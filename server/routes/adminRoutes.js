const express = require('express');
const router = express.Router();
const SecurityRequest = require('../models/SecurityRequest');
const RequestActivity = require('../models/RequestActivity');
const ServiceEstimate = require('../models/ServiceEstimate');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { authenticateUser, adminOnly } = require('../middleware/auth');
const { sendUserNotification, sendAdminNotification, logRequestActivity } = require('../utils/notify');

// Apply adminOnly and authenticateUser to all routes in this router
router.use(authenticateUser, adminOnly);

// Allowed status transitions map for robust security
const VALID_TRANSITIONS = {
  PENDING: ['UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CANCELLED'],
  UNDER_REVIEW: ['APPROVED', 'REJECTED', 'CANCELLED'],
  APPROVED: ['QUOTATION_SENT', 'CANCELLED'],
  QUOTATION_SENT: ['QUOTATION_ACCEPTED', 'REJECTED', 'CANCELLED'],
  QUOTATION_ACCEPTED: ['PAYMENT_PENDING', 'CANCELLED'],
  PAYMENT_PENDING: ['PAID', 'CONFIRMED', 'CANCELLED'],
  PAID: ['CONFIRMED'],
  CONFIRMED: ['COMPLETED', 'CANCELLED'],
  REJECTED: [],
  COMPLETED: [],
  CANCELLED: []
};

// @desc    Admin Dashboard Metrics
// @route   GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'USER' });
    const totalRequests = await SecurityRequest.countDocuments();
    const pendingRequests = await SecurityRequest.countDocuments({ status: 'PENDING' });
    const underReviewRequests = await SecurityRequest.countDocuments({ status: 'UNDER_REVIEW' });
    const approvedRequests = await SecurityRequest.countDocuments({ status: 'APPROVED' });
    const paymentPendingRequests = await SecurityRequest.countDocuments({ status: { $in: ['QUOTATION_SENT', 'QUOTATION_ACCEPTED', 'PAYMENT_PENDING'] } });
    const confirmedRequests = await SecurityRequest.countDocuments({ status: 'CONFIRMED' });
    const completedRequests = await SecurityRequest.countDocuments({ status: 'COMPLETED' });

    // Calculate total revenue from paid payments
    const paymentsSummary = await Payment.aggregate([
      { $match: { status: 'PAID' } },
      { $group: { _id: null, totalRevenue: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    const totalRevenue = paymentsSummary.length > 0 ? paymentsSummary[0].totalRevenue : 0;
    const paidCount = paymentsSummary.length > 0 ? paymentsSummary[0].count : 0;

    // Recent requests
    const recentRequests = await SecurityRequest.find()
      .populate('user', 'name email mobile')
      .populate('service', 'name nameMarathi')
      .populate('estimate')
      .sort({ createdAt: -1 })
      .limit(10);

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalRequests,
        pending: pendingRequests,
        underReview: underReviewRequests,
        approved: approvedRequests,
        paymentPending: paymentPendingRequests,
        confirmed: confirmedRequests,
        completed: completedRequests,
        paidCount,
        totalRevenue
      },
      recentRequests
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load admin dashboard.' });
  }
});

// @desc    Get all requests with filtering and search
// @route   GET /api/admin/requests
router.get('/requests', async (req, res) => {
  try {
    const { status, service, search, startDate, endDate } = req.query;

    const filter = {};

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    if (service && service !== 'ALL') {
      filter.serviceName = service;
    }

    if (startDate || endDate) {
      filter.eventDate = {};
      if (startDate) filter.eventDate.$gte = new Date(startDate);
      if (endDate) filter.eventDate.$lte = new Date(endDate);
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { requestId: searchRegex },
        { fullName: searchRegex },
        { mobile: searchRegex },
        { eventName: searchRegex },
        { eventLocation: searchRegex }
      ];
    }

    const rawRequests = await SecurityRequest.find(filter)
      .populate('user', 'name email mobile')
      .populate('service', 'name nameMarathi')
      .populate('payment')
      .sort({ createdAt: -1 });

    const requests = await Promise.all(
      rawRequests.map(async (r) => {
        const reqObj = r.toObject();
        const latestEstimate = await ServiceEstimate.findOne({ request: r._id }).sort({ createdAt: -1 });
        if (latestEstimate) {
          reqObj.estimate = latestEstimate;
          if (!r.estimate || r.estimate.toString() !== latestEstimate._id.toString()) {
            await SecurityRequest.findByIdAndUpdate(r._id, { estimate: latestEstimate._id });
          }
        } else {
          reqObj.estimate = null;
        }
        return reqObj;
      })
    );

    return res.json({
      success: true,
      count: requests.length,
      requests
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load requests.' });
  }
});

// @desc    Get single request details for Admin
// @route   GET /api/admin/requests/:id
router.get('/requests/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = id.startsWith('MCF-') ? { requestId: id } : { _id: id };

    let request = await SecurityRequest.findOne(query)
      .populate('user', 'name email mobile address createdAt')
      .populate('payment');

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    // Always fetch the latest ServiceEstimate for this request to guarantee latest values
    const latestEstimate = await ServiceEstimate.findOne({ request: request._id }).sort({ createdAt: -1 });
    request = request.toObject();
    if (latestEstimate) {
      request.estimate = latestEstimate;
      await SecurityRequest.findByIdAndUpdate(request._id, { estimate: latestEstimate._id });
    } else {
      request.estimate = null;
    }

    const activities = await RequestActivity.find({ request: request._id })
      .sort({ createdAt: 1 })
      .populate('performedBy', 'name role');

    return res.json({
      success: true,
      request,
      activities
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load request details.' });
  }
});

// @desc    Update request status by Admin
// @route   PATCH /api/admin/requests/:id/status
router.patch('/requests/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes, rejectionReason } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required.' });
    }

    const request = await SecurityRequest.findById(id).populate('user');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found.' });
    }

    const currentStatus = request.status;
    const validNextStatuses = VALID_TRANSITIONS[currentStatus] || [];

    // Check transition validity
    if (!validNextStatuses.includes(status) && status !== currentStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from ${currentStatus} to ${status}. Allowed: ${validNextStatuses.join(', ') || 'None'}`
      });
    }

    request.status = status;
    if (adminNotes !== undefined) request.adminNotes = adminNotes;
    if (rejectionReason !== undefined) request.rejectionReason = rejectionReason;

    await request.save();

    // Human-readable titles for Marathi and English
    const statusText = {
      UNDER_REVIEW: { en: 'Request Under Review', mr: 'विनंती पुनरावलोकनाधीन आहे' },
      APPROVED: { en: 'Request Approved', mr: 'विनंती मंजूर झाली' },
      REJECTED: { en: 'Request Rejected', mr: 'विनंती नाकारली' },
      COMPLETED: { en: 'Security Service Completed', mr: 'सुरक्षा सेवा यशस्वीरित्या पूर्ण झाली' },
      CANCELLED: { en: 'Request Cancelled', mr: 'विनंती रद्द केली' },
      CONFIRMED: { en: 'Booking Confirmed', mr: 'बुकिंग निश्चित झाले' }
    };

    const actionText = statusText[status] || { en: `Status updated to ${status}`, mr: `स्थिती ${status} करण्यात आली` };

    // Log Activity
    await logRequestActivity({
      requestId: request._id,
      action: `STATUS_${status}`,
      title: actionText.en,
      titleMarathi: actionText.mr,
      description: `Admin updated request status to ${status}.${adminNotes ? ' Note: ' + adminNotes : ''}`,
      descriptionMarathi: `प्रशासकाने स्थिती ${actionText.mr} मध्ये बदलली.${adminNotes ? ' टीप: ' + adminNotes : ''}`,
      performedBy: req.user._id,
      role: 'ADMIN'
    });

    // Notify User
    await sendUserNotification({
      userId: request.user._id,
      type: `REQUEST_${status}`,
      title: actionText.en,
      titleMarathi: actionText.mr,
      message: `Your security service request ${request.requestId} status has been updated to: ${status}.${rejectionReason ? ' Reason: ' + rejectionReason : ''}`,
      messageMarathi: `तुमची सुरक्षा विनंती ${request.requestId} अद्ययावत केली आहे: ${actionText.mr}.${rejectionReason ? ' कारण: ' + rejectionReason : ''}`,
      relatedRequestId: request._id
    });

    return res.json({
      success: true,
      message: `Request status updated to ${status}.`,
      request
    });
  } catch (error) {
    console.error('Update status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update request status.' });
  }
});

// @desc    Get all payments for Admin with search, status & date filters
// @route   GET /api/admin/payments
router.get('/payments', async (req, res) => {
  try {
    const { status, search, startDate, endDate } = req.query;
    const filter = {};

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        filter.createdAt.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      // Also look for matching users
      const matchingUsers = await User.find({
        $or: [
          { name: searchRegex },
          { email: searchRegex },
          { mobile: searchRegex }
        ]
      }).select('_id');

      const userIds = matchingUsers.map(u => u._id);

      // Also look for matching requests
      const matchingRequests = await SecurityRequest.find({
        $or: [
          { requestId: searchRegex },
          { eventName: searchRegex },
          { serviceName: searchRegex }
        ]
      }).select('_id');

      const requestIds = matchingRequests.map(r => r._id);

      filter.$or = [
        { paymentId: searchRegex },
        { razorpayPaymentId: searchRegex },
        { razorpayOrderId: searchRegex },
        { user: { $in: userIds } },
        { request: { $in: requestIds } }
      ];
    }

    const payments = await Payment.find(filter)
      .populate('user', 'name email mobile address')
      .populate('request', 'requestId serviceName eventName eventDate eventLocation status crowdSize personnelRequired')
      .populate('estimate', 'estimateId total securityCharges durationCharges transportationCharges additionalCharges tax discount')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: payments.length,
      payments
    });
  } catch (error) {
    console.error('Admin payments query error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load payments.' });
  }
});

// @desc    Admin update payment status (e.g. verify and mark PAID, or mark REFUNDED)
// @route   PATCH /api/admin/payments/:id/status
router.patch('/payments/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, gatewayPaymentReference } = req.body;

    if (!status || !['PENDING', 'PROCESSING', 'PAID', 'FAILED', 'REFUNDED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Valid status is required.' });
    }

    const query = id.startsWith('MCF-PAY-') ? { paymentId: id } : { _id: id };
    const payment = await Payment.findOne(query).populate('request');
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const previousStatus = payment.status;
    payment.status = status;
    if (notes) payment.notes = notes;

    if (status === 'PAID') {
      payment.paidAt = new Date();
      payment.verifiedBy = req.user._id;
      payment.verificationMethod = 'MANUAL_ADMIN';
      if (gatewayPaymentReference) {
        payment.gatewayPaymentReference = gatewayPaymentReference;
      } else if (payment.userSubmittedReference) {
        payment.gatewayPaymentReference = payment.userSubmittedReference;
      }
    } else if (status === 'REFUNDED') {
      payment.refundedAt = new Date();
    }

    await payment.save();

    // If marked as PAID and was not previously PAID, authoritatively confirm booking
    if (status === 'PAID' && previousStatus !== 'PAID') {
      const request = await SecurityRequest.findById(payment.request._id);
      if (request && request.status !== 'CONFIRMED') {
        request.status = 'CONFIRMED';
        request.payment = payment._id;
        await request.save();

        // 1. Activity Log
        await logRequestActivity({
          requestId: request._id,
          action: 'BOOKING_CONFIRMED',
          title: 'Payment Verified & Booking Confirmed',
          titleMarathi: 'पेमेंट सत्यापित आणि बुकिंग निश्चित झाले',
          description: `Admin verified PhonePe QR payment of ₹${payment.amount.toLocaleString('en-IN')} (Ref: ${payment.gatewayPaymentReference || payment.paymentId}). Booking is CONFIRMED.`,
          descriptionMarathi: `प्रशासकाने ₹${payment.amount.toLocaleString('en-IN')} चे फोनपे पेमेंट सत्यापित केले (संदर्भ: ${payment.gatewayPaymentReference || payment.paymentId}). स्थिती आता निश्चित आहे.`,
          performedBy: req.user._id,
          role: 'ADMIN'
        });

        // 2. Notify Customer
        await sendUserNotification({
          userId: payment.user,
          type: 'BOOKING_CONFIRMED',
          title: 'Booking Confirmed!',
          titleMarathi: 'बुकिंग निश्चित झाले!',
          message: `Your payment of ₹${payment.amount.toLocaleString('en-IN')} has been verified. Security request ${request.requestId} is CONFIRMED.`,
          messageMarathi: `तुमचे ₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट सत्यापित झाले आहे. सुरक्षा विनंती ${request.requestId} निश्चित झाली आहे.`,
          relatedRequestId: request._id
        });

        // 3. Notify Admin
        await sendAdminNotification({
          type: 'PAYMENT_VERIFIED',
          title: 'Payment Verified & Booking Confirmed',
          titleMarathi: 'पेमेंट सत्यापित आणि बुकिंग निश्चित',
          message: `Payment of ₹${payment.amount.toLocaleString('en-IN')} verified for Request ${request.requestId}. Service is now CONFIRMED.`,
          messageMarathi: `विनंती ${request.requestId} साठी ₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट सत्यापित झाले. सेवा आता निश्चित आहे.`,
          relatedRequestId: request._id
        });
      }
    }

    return res.json({
      success: true,
      message: `Payment status updated to ${status}.${status === 'PAID' ? ' Booking is now CONFIRMED.' : ''}`,
      payment
    });
  } catch (error) {
    console.error('Update payment status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update payment status.' });
  }
});

// @desc    Get all registered users for Admin
// @route   GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'USER' })
      .select('-password')
      .sort({ createdAt: -1 });

    // Attach request counts for each user
    const usersWithCounts = await Promise.all(
      users.map(async (u) => {
        const count = await SecurityRequest.countDocuments({ user: u._id });
        return {
          ...u.toObject(),
          requestCount: count
        };
      })
    );

    return res.json({
      success: true,
      count: usersWithCounts.length,
      users: usersWithCounts
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load users.' });
  }
});

// @desc    Get aggregate reports data
// @route   GET /api/admin/reports
router.get('/reports', async (req, res) => {
  try {
    // 1. Requests by status
    const byStatus = await SecurityRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // 2. Requests by service
    const byService = await SecurityRequest.aggregate([
      { $group: { _id: '$serviceName', count: { $sum: 1 } } }
    ]);

    // 3. Payments by status & sum
    const paymentMetrics = await Payment.aggregate([
      {
        $group: {
          _id: '$status',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      }
    ]);

    const totalRequests = await SecurityRequest.countDocuments();
    const confirmedCount = await SecurityRequest.countDocuments({ status: 'CONFIRMED' });
    const completedCount = await SecurityRequest.countDocuments({ status: 'COMPLETED' });

    return res.json({
      success: true,
      report: {
        totalRequests,
        confirmedCount,
        completedCount,
        byStatus,
        byService,
        paymentMetrics
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to load reports.' });
  }
});

module.exports = router;
