const express = require('express');
const router = express.Router();
const SecurityRequest = require('../models/SecurityRequest');
const RequestActivity = require('../models/RequestActivity');
const Service = require('../models/Service');
const { getNextSequence } = require('../models/Counter');
const { authenticateUser } = require('../middleware/auth');
const { sendUserNotification, sendAdminNotification, logRequestActivity } = require('../utils/notify');

// @desc    Submit a new security service request
// @route   POST /api/requests
// @access  Private (User)
router.post('/', authenticateUser, async (req, res) => {
  try {
    const {
      serviceId,
      serviceName,
      fullName,
      mobile,
      email,
      address,
      eventName,
      eventDate,
      startTime,
      endTime,
      eventLocation,
      crowdSize,
      personnelRequired,
      vipSecurity,
      crowdManagement,
      entryExitManagement,
      additionalRequirements,
      document
    } = req.body;

    if (!eventName || !eventDate || !eventLocation || !personnelRequired) {
      return res.status(400).json({
        success: false,
        message: 'Please provide event name, date, location, and personnel required.'
      });
    }

    if (Number(personnelRequired) < 1) {
      return res.status(400).json({
        success: false,
        message: 'At least 1 security personnel must be requested.'
      });
    }

    // Resolve service name if serviceId is provided
    let resolvedServiceName = serviceName;
    if (serviceId && !resolvedServiceName) {
      const s = await Service.findById(serviceId);
      if (s) resolvedServiceName = s.name;
    }
    if (!resolvedServiceName) {
      resolvedServiceName = 'Custom Security Bandobast';
    }

    // Generate atomic sequential Request ID: MCF-1001, MCF-1002, etc.
    const seq = await getNextSequence('requestId');
    const requestId = `MCF-${seq}`;

    const newRequest = await SecurityRequest.create({
      requestId,
      user: req.user._id,
      service: serviceId || null,
      serviceName: resolvedServiceName,
      fullName: fullName || req.user.name,
      mobile: mobile || req.user.mobile,
      email: email || req.user.email,
      address: address || req.user.address || '',
      eventName,
      eventDate,
      startTime: startTime || '',
      endTime: endTime || '',
      eventLocation,
      crowdSize: crowdSize || 'Under 500',
      personnelRequired: Number(personnelRequired),
      vipSecurity: Boolean(vipSecurity),
      crowdManagement: Boolean(crowdManagement),
      entryExitManagement: Boolean(entryExitManagement),
      additionalRequirements: additionalRequirements || '',
      document: document || '',
      status: 'PENDING'
    });

    // 1. Log Activity
    await logRequestActivity({
      requestId: newRequest._id,
      action: 'REQUEST_SUBMITTED',
      title: 'Request Submitted',
      titleMarathi: 'विनंती यशस्वीरित्या सादर केली',
      description: `Service request ${requestId} submitted for ${eventName}.`,
      descriptionMarathi: `${eventName} साठी सुरक्षा विनंती ${requestId} सादर केली.`,
      performedBy: req.user._id,
      role: 'USER'
    });

    // 2. Notify Admin
    await sendAdminNotification({
      type: 'NEW_REQUEST',
      title: 'New Service Request',
      titleMarathi: 'नवीन सेवा विनंती',
      message: `Request ${requestId} received from ${fullName || req.user.name} for ${resolvedServiceName}.`,
      messageMarathi: `${fullName || req.user.name} यांच्याकडून ${resolvedServiceName} साठी नवीन विनंती ${requestId} प्राप्त झाली.`,
      relatedRequestId: newRequest._id
    });

    // 3. Notify User
    await sendUserNotification({
      userId: req.user._id,
      type: 'REQUEST_SUBMITTED',
      title: 'Request Submitted Successfully',
      titleMarathi: 'विनंती यशस्वीपणे पाठवली',
      message: `Your request ${requestId} has been submitted and is currently pending review.`,
      messageMarathi: `तुमची विनंती ${requestId} दाखल झाली असून ती पुनरावलोकनासाठी प्रलंबित आहे.`,
      relatedRequestId: newRequest._id
    });

    return res.status(201).json({
      success: true,
      message: 'Security service request submitted successfully.',
      requestId: newRequest.requestId,
      request: newRequest
    });
  } catch (error) {
    console.error('Request creation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to submit service request.'
    });
  }
});

// @desc    Get user's own requests
// @route   GET /api/requests/my
// @access  Private (User)
router.get('/my', authenticateUser, async (req, res) => {
  try {
    const ServiceEstimate = require('../models/ServiceEstimate');
    const rawRequests = await SecurityRequest.find({ user: req.user._id })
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
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve your requests.'
    });
  }
});

// @desc    Get single request details by ID or requestId
// @route   GET /api/requests/:id
// @access  Private
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;

    const ServiceEstimate = require('../models/ServiceEstimate');
    let request = null;

    if (id.startsWith('MCF-E')) {
      const estimate = await ServiceEstimate.findOne({ estimateId: id });
      if (estimate && estimate.request) {
        request = await SecurityRequest.findById(estimate.request)
          .populate('payment')
          .populate('user', 'name email mobile address');
      }
    } else if (id.startsWith('MCF-')) {
      request = await SecurityRequest.findOne({ requestId: id })
        .populate('payment')
        .populate('user', 'name email mobile address');
    } else {
      // Try finding by request _id
      request = await SecurityRequest.findById(id)
        .populate('payment')
        .populate('user', 'name email mobile address');

      // If not found, check if id is an estimate _id
      if (!request) {
        const est = await ServiceEstimate.findById(id);
        if (est && est.request) {
          request = await SecurityRequest.findById(est.request)
            .populate('payment')
            .populate('user', 'name email mobile address');
        }
      }
    }

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Security service request not found.'
      });
    }

    // Always ensure the latest ServiceEstimate is attached to the request
    const latestEstimate = await ServiceEstimate.findOne({ request: request._id }).sort({ createdAt: -1 });
    request = request.toObject();
    if (latestEstimate) {
      request.estimate = latestEstimate;
      await SecurityRequest.findByIdAndUpdate(request._id, { estimate: latestEstimate._id });
    } else {
      request.estimate = null;
    }

    // Role ownership check: user must own the request unless they are ADMIN
    if (req.user.role !== 'ADMIN' && request.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this request.'
      });
    }

    // Get Request Activities sorted chronologically
    const activities = await RequestActivity.find({ request: request._id })
      .sort({ createdAt: 1 })
      .populate('performedBy', 'name role');

    return res.json({
      success: true,
      request,
      activities
    });
  } catch (error) {
    console.error('Get request error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve request details.'
    });
  }
});

module.exports = router;
