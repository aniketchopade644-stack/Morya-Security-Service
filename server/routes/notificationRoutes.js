const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const User = require('../models/User');
const { authenticateUser } = require('../middleware/auth');
const { sendPushToUser } = require('../utils/fcm');
const { isFirebaseConfigured } = require('../config/firebase');

// @desc    Get current user or admin notifications
// @route   GET /api/notifications
// @access  Private
router.get('/', authenticateUser, async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .populate('relatedRequestId', 'requestId eventName status')
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      user: req.user._id,
      read: false
    });

    return res.json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications.'
    });
  }
});

// @desc    Mark single notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Private
router.patch('/:id/read', authenticateUser, async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    if (notification.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    notification.read = true;
    await notification.save();

    return res.json({
      success: true,
      message: 'Notification marked as read.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update notification.' });
  }
});

// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Private
router.patch('/read-all', authenticateUser, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    return res.json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to mark all as read.' });
  }
});

// @desc    Register or refresh device FCM token
// @route   POST /api/notifications/register-token
// @access  Private
router.post('/register-token', authenticateUser, async (req, res) => {
  try {
    const { token, deviceType } = req.body;
    if (!token || typeof token !== 'string' || token.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Valid FCM token is required.' });
    }

    const userAgent = req.headers['user-agent'] || '';
    let detectedType = deviceType || 'browser';
    if (!deviceType) {
      if (/android/i.test(userAgent)) detectedType = 'android';
      else if (/iphone|ipad|ipod/i.test(userAgent)) detectedType = 'ios';
      else if (/windows|macintosh|linux/i.test(userAgent)) detectedType = 'desktop';
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    await user.addFcmToken(token.trim(), detectedType, userAgent);

    return res.json({
      success: true,
      message: 'FCM device token registered successfully.',
      deviceType: detectedType,
      activeDevices: user.fcmTokens.length
    });
  } catch (error) {
    console.error('Error registering FCM token:', error);
    return res.status(500).json({ success: false, message: 'Failed to register FCM token.' });
  }
});

// @desc    Unregister device FCM token (e.g. on logout or permission revocation)
// @route   POST /api/notifications/unregister-token
// @access  Private
router.post('/unregister-token', authenticateUser, async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Token is required.' });
    }

    const user = await User.findById(req.user._id);
    if (user) {
      await user.removeFcmToken(token);
    }

    return res.json({
      success: true,
      message: 'FCM token removed.'
    });
  } catch (error) {
    console.error('Error unregistering FCM token:', error);
    return res.status(500).json({ success: false, message: 'Failed to unregister token.' });
  }
});

// @desc    Get Firebase public config (safe client params only)
// @route   GET /api/notifications/firebase-config
// @access  Public
router.get('/firebase-config', (req, res) => {
  res.json({
    success: true,
    isConfigured: isFirebaseConfigured(),
    config: {
      projectId: process.env.FIREBASE_PROJECT_ID || '',
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.FIREBASE_APP_ID || '',
      apiKey: process.env.FIREBASE_API_KEY || '',
      authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
      vapidKey: process.env.FIREBASE_VAPID_KEY || ''
    }
  });
});

// @desc    Send test push notification to current user/admin device
// @route   POST /api/notifications/test-push
// @access  Private
router.post('/test-push', authenticateUser, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const tokenCount = user.fcmTokens?.length || 0;

    if (tokenCount === 0) {
      return res.status(400).json({
        success: false,
        message: 'No registered device tokens found for this account. Please enable notifications on this device first.'
      });
    }

    const targetUrl = user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
    const result = await sendPushToUser(user._id, {
      title: 'Morya Security Service',
      body: `Test notification successful! Your ${user.role.toLowerCase()} device is verified and ready.`,
      data: { type: 'TEST_NOTIFICATION' },
      clickAction: targetUrl
    });

    return res.json({
      success: true,
      message: `Test notification dispatched to ${tokenCount} registered device(s).`,
      result
    });
  } catch (error) {
    console.error('Error sending test push:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to send test push notification.'
    });
  }
});

// @desc    Submit public contact enquiry (notifies Admin on phone and PC)
// @route   POST /api/notifications/inquiry
// @access  Public
router.post('/inquiry', async (req, res) => {
  try {
    const { name, phone, message } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Name and phone number are required.' });
    }

    const { sendAdminNotification } = require('../utils/notify');
    await sendAdminNotification({
      type: 'CONTACT_INQUIRY',
      title: 'New Website Inquiry',
      titleMarathi: 'नवीन वेबसाईट संपर्क चौकशी',
      message: `Inquiry from ${name} (${phone}): ${message || 'Security service inquiry'}`,
      messageMarathi: `${name} (${phone}) यांच्याकडून नवीन चौकशी संदेश: ${message || 'सुरक्षा सेवेबद्दल चौकशी'}`
    });

    return res.json({
      success: true,
      message: 'Inquiry delivered to Admin successfully.'
    });
  } catch (error) {
    console.error('Error handling contact inquiry:', error);
    return res.status(500).json({ success: false, message: 'Failed to process inquiry.' });
  }
});

module.exports = router;
