const Notification = require('../models/Notification');
const RequestActivity = require('../models/RequestActivity');
const User = require('../models/User');
const { sendPushToUser, sendPushToAdmin } = require('./fcm');

/**
 * Send notification to a specific user (saves to DB and triggers Web Push)
 */
const sendUserNotification = async ({
  userId,
  type,
  title,
  titleMarathi,
  message,
  messageMarathi,
  relatedRequestId
}) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      titleMarathi: titleMarathi || title,
      message,
      messageMarathi: messageMarathi || message,
      relatedRequestId
    });

    // Determine target link for push notification
    let clickAction = '/dashboard';
    if (type === 'ESTIMATE_SENT') {
      clickAction = '/dashboard/estimates';
    } else if (relatedRequestId) {
      clickAction = `/dashboard/requests/${relatedRequestId}`;
    }

    // Send push notification to user's registered devices
    sendPushToUser(userId, {
      title: 'Morya Security Service',
      body: message,
      data: {
        notificationId: String(notification._id),
        type,
        relatedRequestId: relatedRequestId ? String(relatedRequestId) : ''
      },
      clickAction
    }).catch((err) => console.error('Failed to send user push notification:', err.message));

    return notification;
  } catch (error) {
    console.error('Error creating user notification:', error);
  }
};

/**
 * Send notification to all admin users (saves to DB and triggers Web Push)
 * There is only ONE authorized Admin account in Morya Security Services
 */
const sendAdminNotification = async ({
  type,
  title,
  titleMarathi,
  message,
  messageMarathi,
  relatedRequestId
}) => {
  try {
    const admin = await User.findOne({ role: 'ADMIN' });
    if (!admin) {
      console.warn('No admin user found to receive notification');
      return null;
    }

    const notification = await Notification.create({
      user: admin._id,
      type,
      title,
      titleMarathi: titleMarathi || title,
      message,
      messageMarathi: messageMarathi || message,
      relatedRequestId
    });

    // Determine push message according to system requirements
    let pushBody = message;
    if (type === 'NEW_REQUEST') {
      // Exactly required by prompt: "New service request received. Please log in to review the details."
      pushBody = 'New service request received. Please log in to review the details.';
    }

    let clickAction = '/admin/dashboard';
    if (relatedRequestId) {
      clickAction = `/admin/requests/${relatedRequestId}`;
    }

    // Send push notification to Admin's registered phone and computer
    sendPushToAdmin({
      title: 'Morya Security Service',
      body: pushBody,
      data: {
        notificationId: String(notification._id),
        type,
        relatedRequestId: relatedRequestId ? String(relatedRequestId) : ''
      },
      clickAction
    }).catch((err) => console.error('Failed to send admin push notification:', err.message));

    return notification;
  } catch (error) {
    console.error('Error creating admin notification:', error);
  }
};

/**
 * Log an activity event for a Security Request
 */
const logRequestActivity = async ({
  requestId,
  action,
  title,
  titleMarathi,
  description,
  descriptionMarathi,
  performedBy,
  role = 'SYSTEM'
}) => {
  try {
    const activity = await RequestActivity.create({
      request: requestId,
      action,
      title,
      titleMarathi: titleMarathi || title,
      description,
      descriptionMarathi: descriptionMarathi || description,
      performedBy,
      role
    });
    return activity;
  } catch (error) {
    console.error('Error logging request activity:', error);
  }
};

module.exports = {
  sendUserNotification,
  sendAdminNotification,
  logRequestActivity
};
