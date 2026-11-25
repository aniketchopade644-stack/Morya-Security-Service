const express = require('express');
const router = express.Router();
const ServiceEstimate = require('../models/ServiceEstimate');
const SecurityRequest = require('../models/SecurityRequest');
const { getNextSequence } = require('../models/Counter');
const { authenticateUser, adminOnly } = require('../middleware/auth');
const { sendUserNotification, sendAdminNotification, logRequestActivity } = require('../utils/notify');

// @desc    Create or Revise a Service Estimate for a request
// @route   POST /api/estimates (or /api/admin/estimates)
// @access  Admin only
router.post('/', authenticateUser, adminOnly, async (req, res) => {
  try {
    const {
      requestId,
      securityCharges = 0,
      durationCharges = 0,
      transportationCharges = 0,
      discount = 0,
      validUntil,
      notes = ''
    } = req.body;

    if (!requestId) {
      return res.status(400).json({
        success: false,
        message: 'Request ID is required to generate an estimate.'
      });
    }

    const request = await SecurityRequest.findById(requestId).populate('user');
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Security request not found.'
      });
    }

    // Dynamic Total Calculation with strict numeric validation and non-negative clamping
    // Treat empty fields as 0 and prevent negative amounts
    const sec = Math.max(0, Number(securityCharges) || 0);
    const dur = Math.max(0, Number(durationCharges) || 0);
    const trans = Math.max(0, Number(transportationCharges) || 0);
    const disc = Math.max(0, Number(discount) || 0);

    // Simplified calculation formula:
    // Final Estimate = Security Personnel Charges + Duration / Shift Charges + Transportation Charges - Applicable Discount
    const calculatedTotal = Math.max(0, sec + dur + trans - disc);

    // Check if an estimate already exists for this request (Revision)
    // Find latest existing estimate for this request
    let estimate = await ServiceEstimate.findOne({ request: request._id }).sort({ createdAt: -1 });
    if (!estimate && request.estimate) {
      estimate = await ServiceEstimate.findById(request.estimate);
    }

    let estimateId;
    let isRevision = false;

    if (estimate) {
      // PRESERVE existing estimateId when revising
      isRevision = true;
      estimateId = estimate.estimateId;
      estimate.securityCharges = sec;
      estimate.durationCharges = dur;
      estimate.transportationCharges = trans;
      estimate.additionalCharges = 0; // Completely removed / reset
      estimate.tax = 0; // Completely removed / reset
      estimate.discount = disc;
      estimate.total = calculatedTotal;
      if (validUntil) estimate.validUntil = validUntil;
      if (notes !== undefined) estimate.notes = notes.trim();
      estimate.status = 'SENT';
      estimate.rejectionReason = ''; // Clear previous rejection if revising
      await estimate.save();
    } else {
      // Generate atomic sequence ID: MCF-E1001, MCF-E1002
      const seq = await getNextSequence('estimateId');
      estimateId = `MCF-E${seq}`;

      estimate = await ServiceEstimate.create({
        estimateId,
        request: request._id,
        user: request.user._id,
        securityCharges: sec,
        durationCharges: dur,
        transportationCharges: trans,
        additionalCharges: 0, // Completely removed / reset
        tax: 0, // Completely removed / reset
        discount: disc,
        total: calculatedTotal,
        validUntil: validUntil || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        notes: notes ? notes.trim() : '',
        status: 'SENT'
      });
    }

    // Synchronize any existing estimate records for this request in MongoDB
    // to guarantee identical latest values across all collections without deleting any records
    await ServiceEstimate.updateMany(
      { request: request._id },
      {
        $set: {
          securityCharges: sec,
          durationCharges: dur,
          transportationCharges: trans,
          additionalCharges: 0,
          tax: 0,
          discount: disc,
          total: calculatedTotal,
          status: 'SENT',
          validUntil: estimate.validUntil,
          notes: estimate.notes
        }
      }
    );

    // Update Request status to QUOTATION_SENT and ensure authoritative estimate link
    request.status = 'QUOTATION_SENT';
    request.estimate = estimate._id;
    await request.save();

    // Log Activity
    await logRequestActivity({
      requestId: request._id,
      action: isRevision ? 'SERVICE_ESTIMATE_REVISED' : 'SERVICE_ESTIMATE_SENT',
      title: isRevision ? 'Service Estimate Revised' : 'Service Estimate Sent',
      titleMarathi: isRevision ? 'सेवा अंदाजपत्रक सुधारले' : 'सेवा अंदाजपत्रक पाठवले',
      description: `Service Estimate ${estimateId} of ₹${calculatedTotal.toLocaleString('en-IN')} ${isRevision ? 'revised' : 'sent'} by admin.`,
      descriptionMarathi: `प्रशासकाकडून ₹${calculatedTotal.toLocaleString('en-IN')} चे सेवा अंदाजपत्रक ${estimateId} ${isRevision ? 'सुधारले' : 'पाठवले'}.`,
      performedBy: req.user._id,
      role: 'ADMIN'
    });

    // Notify User
    await sendUserNotification({
      userId: request.user._id,
      type: 'ESTIMATE_SENT',
      title: isRevision ? 'Service Estimate Revised' : 'New Service Estimate',
      titleMarathi: isRevision ? 'सेवा अंदाजपत्रक सुधारले' : 'नवीन सेवा अंदाजपत्रक',
      message: `Estimate ${estimateId} has been ${isRevision ? 'revised' : 'created'} for Request ${request.requestId}. Total Amount: ₹${calculatedTotal.toLocaleString('en-IN')}.`,
      messageMarathi: `विनंती ${request.requestId} साठी अंदाजपत्रक ${estimateId} ${isRevision ? 'सुधारले' : 'तयार केले'} आहे. एकूण रक्कम: ₹${calculatedTotal.toLocaleString('en-IN')}.`,
      relatedRequestId: request._id
    });

    return res.status(isRevision ? 200 : 201).json({
      success: true,
      message: isRevision
        ? 'Service Estimate revised and updated successfully.'
        : 'Service Estimate generated and sent to user successfully.',
      estimate
    });
  } catch (error) {
    console.error('Estimate creation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create service estimate.'
    });
  }
});

// @desc    Get user's estimates (deduplicated: one latest estimate per request)
// @route   GET /api/estimates/my
// @access  Private (User)
router.get('/my', authenticateUser, async (req, res) => {
  try {
    // Find all requests belonging to this user that have at least one estimate
    const userRequests = await SecurityRequest.find({ user: req.user._id }).select('_id');
    const requestIds = userRequests.map((r) => r._id);

    // For each request, fetch only the LATEST estimate document (prevents duplicate display)
    const estimatePromises = requestIds.map((rid) =>
      ServiceEstimate.findOne({ request: rid, user: req.user._id })
        .sort({ createdAt: -1 })
        .populate('request')
    );

    const allEstimates = await Promise.all(estimatePromises);

    // Filter out nulls (requests with no estimate) and sort by most recent first
    const estimates = allEstimates
      .filter((e) => e !== null)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json({
      success: true,
      count: estimates.length,
      estimates
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your estimates.'
    });
  }
});

// @desc    Get single estimate by ID
// @route   GET /api/estimates/:id
// @access  Private
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const mongoose = require('mongoose');

    let estimate = null;

    if (id.startsWith('MCF-E')) {
      estimate = await ServiceEstimate.findOne({ estimateId: id });
    } else if (id.startsWith('MCF-')) {
      const secReq = await SecurityRequest.findOne({ requestId: id });
      if (secReq) {
        estimate = await ServiceEstimate.findOne({ request: secReq._id }).sort({ createdAt: -1 });
      }
    } else if (mongoose.Types.ObjectId.isValid(id)) {
      estimate = await ServiceEstimate.findById(id);
      if (!estimate) {
        estimate = await ServiceEstimate.findOne({ request: id }).sort({ createdAt: -1 });
      }
    }

    if (!estimate) {
      return res.status(404).json({
        success: false,
        message: 'Service estimate not found.'
      });
    }

    await estimate.populate([
      {
        path: 'request',
        populate: { path: 'user', select: 'name email mobile address' }
      },
      {
        path: 'user',
        select: 'name email mobile address'
      }
    ]);

    // RBAC check
    const estimateOwnerId = estimate.user?._id ? estimate.user._id.toString() : estimate.user?.toString();
    if (req.user.role !== 'ADMIN' && estimateOwnerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this estimate.'
      });
    }

    return res.json({
      success: true,
      estimate
    });
  } catch (error) {
    console.error('Get estimate error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve estimate.'
    });
  }
});

// @desc    User accepts a service estimate
// @route   PATCH /api/estimates/:id/accept
// @access  Private (User)
router.patch('/:id/accept', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const mongoose = require('mongoose');

    let estimate = null;
    if (id.startsWith('MCF-E')) {
      estimate = await ServiceEstimate.findOne({ estimateId: id }).populate('request');
    } else if (id.startsWith('MCF-')) {
      const secReq = await SecurityRequest.findOne({ requestId: id });
      if (secReq) {
        estimate = await ServiceEstimate.findOne({ request: secReq._id }).sort({ createdAt: -1 }).populate('request');
      }
    } else if (mongoose.Types.ObjectId.isValid(id)) {
      estimate = await ServiceEstimate.findById(id).populate('request');
      if (!estimate) {
        estimate = await ServiceEstimate.findOne({ request: id }).sort({ createdAt: -1 }).populate('request');
      }
    }

    if (!estimate) {
      return res.status(404).json({
        success: false,
        message: 'Service estimate not found.'
      });
    }

    // Verify ownership
    const estimateOwnerId = estimate.user?._id ? estimate.user._id.toString() : estimate.user?.toString();
    if (estimateOwnerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this estimate.'
      });
    }

    if (estimate.status !== 'SENT') {
      return res.status(400).json({
        success: false,
        message: `Estimate cannot be accepted because current status is ${estimate.status}.`
      });
    }

    // Update estimate
    estimate.status = 'ACCEPTED';
    await estimate.save();

    // Update request status to PAYMENT_PENDING
    const request = await SecurityRequest.findById(estimate.request._id);
    if (request) {
      request.status = 'PAYMENT_PENDING';
      await request.save();

      // Log Activity
      await logRequestActivity({
        requestId: request._id,
        action: 'ESTIMATE_ACCEPTED',
        title: 'Estimate Accepted by User',
        titleMarathi: 'वापरकर्त्याने अंदाजपत्रक स्वीकारले',
        description: `User accepted Service Estimate ${estimate.estimateId}. Amount: ₹${estimate.total.toLocaleString('en-IN')}. Payment is now pending.`,
        descriptionMarathi: `वापरकर्त्याने अंदाजपत्रक ${estimate.estimateId} स्वीकारले. रक्कम: ₹${estimate.total.toLocaleString('en-IN')}. पेमेंट प्रलंबित आहे.`,
        performedBy: req.user._id,
        role: 'USER'
      });

      // Admin Notification
      await sendAdminNotification({
        type: 'ESTIMATE_ACCEPTED',
        title: 'Estimate Accepted',
        titleMarathi: 'अंदाजपत्रक स्वीकारले',
        message: `User has accepted Service Estimate ${estimate.estimateId} for Request ${request.requestId}. Payment is now pending.`,
        messageMarathi: `वापरकर्त्याने विनंती ${request.requestId} साठी अंदाजपत्रक ${estimate.estimateId} स्वीकारले आहे. पेमेंट प्रलंबित आहे.`,
        relatedRequestId: request._id
      });

      // User Notification
      await sendUserNotification({
        userId: req.user._id,
        type: 'ESTIMATE_ACCEPTED',
        title: 'Estimate Accepted',
        titleMarathi: 'अंदाजपत्रक स्वीकारले',
        message: `You have accepted Service Estimate ${estimate.estimateId}. Please complete payment of ₹${estimate.total.toLocaleString('en-IN')} to confirm booking.`,
        messageMarathi: `तुम्ही अंदाजपत्रक ${estimate.estimateId} स्वीकारले आहे. बुकिंग निश्चित करण्यासाठी कृपया ₹${estimate.total.toLocaleString('en-IN')} चे पेमेंट करा.`,
        relatedRequestId: request._id
      });
    }

    return res.json({
      success: true,
      message: 'Estimate accepted successfully. Please proceed with payment.',
      estimate
    });
  } catch (error) {
    console.error('Accept estimate error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to accept estimate.'
    });
  }
});

// @desc    User rejects a service estimate
// @route   PATCH /api/estimates/:id/reject
// @access  Private (User)
router.patch('/:id/reject', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const mongoose = require('mongoose');

    let estimate = null;
    if (id.startsWith('MCF-E')) {
      estimate = await ServiceEstimate.findOne({ estimateId: id }).populate('request');
    } else if (id.startsWith('MCF-')) {
      const secReq = await SecurityRequest.findOne({ requestId: id });
      if (secReq) {
        estimate = await ServiceEstimate.findOne({ request: secReq._id }).sort({ createdAt: -1 }).populate('request');
      }
    } else if (mongoose.Types.ObjectId.isValid(id)) {
      estimate = await ServiceEstimate.findById(id).populate('request');
      if (!estimate) {
        estimate = await ServiceEstimate.findOne({ request: id }).sort({ createdAt: -1 }).populate('request');
      }
    }

    if (!estimate) {
      return res.status(404).json({
        success: false,
        message: 'Service estimate not found.'
      });
    }

    // Verify ownership
    const estimateOwnerId = estimate.user?._id ? estimate.user._id.toString() : estimate.user?.toString();
    if (estimateOwnerId !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this estimate.'
      });
    }

    if (estimate.status !== 'SENT') {
      return res.status(400).json({
        success: false,
        message: `Estimate cannot be rejected because current status is ${estimate.status}.`
      });
    }

    estimate.status = 'REJECTED';
    estimate.rejectionReason = reason || 'Declined by customer';
    await estimate.save();

    const request = await SecurityRequest.findById(estimate.request._id);
    if (request) {
      // Log Activity
      await logRequestActivity({
        requestId: request._id,
        action: 'ESTIMATE_REJECTED',
        title: 'Estimate Rejected by User',
        titleMarathi: 'वापरकर्त्याने अंदाजपत्रक नाकारले',
        description: `User declined Service Estimate ${estimate.estimateId}.${reason ? ' Reason: ' + reason : ''}`,
        descriptionMarathi: `वापरकर्त्याने अंदाजपत्रक ${estimate.estimateId} नाकारले.${reason ? ' कारण: ' + reason : ''}`,
        performedBy: req.user._id,
        role: 'USER'
      });

      // Admin Notification
      await sendAdminNotification({
        type: 'ESTIMATE_REJECTED',
        title: 'Estimate Rejected',
        titleMarathi: 'अंदाजपत्रक नाकारले',
        message: `User has rejected Service Estimate ${estimate.estimateId} for Request ${request.requestId}.${reason ? ' Reason: ' + reason : ''}`,
        messageMarathi: `वापरकर्त्याने विनंती ${request.requestId} साठी अंदाजपत्रक ${estimate.estimateId} नाकारले.${reason ? ' कारण: ' + reason : ''}`,
        relatedRequestId: request._id
      });
    }

    return res.json({
      success: true,
      message: 'Estimate rejected.',
      estimate
    });
  } catch (error) {
    console.error('Reject estimate error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reject estimate.'
    });
  }
});

module.exports = router;
