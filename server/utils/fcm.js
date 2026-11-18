const { getFirebaseMessaging, isFirebaseConfigured } = require('../config/firebase');
const User = require('../models/User');

/**
 * Send push notification to a list of FCM device registration tokens
 */
const sendPushNotification = async ({
  tokens = [],
  title = 'Morya Security Service',
  body = '',
  data = {},
  clickAction = '/',
  icon = '/morya-logo.png',
  badge = '/favicon.png'
}) => {
  // Ensure we have unique non-empty tokens
  const validTokens = Array.from(new Set(tokens.filter(Boolean)));

  if (validTokens.length === 0) {
    return { success: false, reason: 'NO_TOKENS', sentCount: 0 };
  }

  // If Firebase is not configured with real credentials yet
  if (!isFirebaseConfigured()) {
    console.log(`📡 [FCM Notification Simulated] (${validTokens.length} device tokens)`);
    console.log(`   Title: ${title}`);
    console.log(`   Body:  ${body}`);
    console.log(`   Link:  ${clickAction}`);
    return {
      success: true,
      simulated: true,
      sentCount: validTokens.length,
      message: 'FCM not configured; push logged to console and saved in DB.'
    };
  }

  const messaging = getFirebaseMessaging();
  if (!messaging) {
    return { success: false, reason: 'MESSAGING_UNAVAILABLE', sentCount: 0 };
  }

  try {
    // Stringify any nested objects in data (FCM requires string key-value pairs)
    const stringData = {};
    for (const [key, val] of Object.entries(data)) {
      stringData[key] = typeof val === 'object' ? JSON.stringify(val) : String(val);
    }
    stringData.title = String(title);
    stringData.body = String(body);
    stringData.url = String(clickAction || '/');

    const message = {
      tokens: validTokens,
      notification: {
        title: String(title),
        body: String(body)
      },
      data: stringData,
      webpush: {
        fcmOptions: {
          link: clickAction || '/'
        },
        notification: {
          title: String(title),
          body: String(body),
          icon: icon || '/morya-logo.png',
          badge: badge || '/favicon.png',
          requireInteraction: true,
          vibrate: [200, 100, 200]
        },
        headers: {
          Urgency: 'high'
        }
      }
    };

    const response = await messaging.sendEachForMulticast(message);
    console.log(`📬 FCM Push sent: ${response.successCount} successful, ${response.failureCount} failed out of ${validTokens.length} tokens.`);

    // Handle expired or invalid tokens automatically
    if (response.failureCount > 0) {
      const deadTokens = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success && resp.error) {
          const code = resp.error.code;
          if (
            code === 'messaging/registration-token-not-registered' ||
            code === 'messaging/invalid-registration-token' ||
            code === 'messaging/mismatched-credential'
          ) {
            deadTokens.push(validTokens[idx]);
          }
        }
      });

      if (deadTokens.length > 0) {
        console.log(`🧹 Removing ${deadTokens.length} stale/expired FCM tokens from database.`);
        await User.updateMany(
          { 'fcmTokens.token': { $in: deadTokens } },
          { $pull: { fcmTokens: { token: { $in: deadTokens } } } }
        ).catch((err) => console.error('Error removing dead tokens:', err));
      }
    }

    return {
      success: response.successCount > 0,
      sentCount: response.successCount,
      failedCount: response.failureCount,
      total: validTokens.length
    };
  } catch (error) {
    console.error('❌ FCM Multicast push send error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Send push notification to a specific user (all their registered devices)
 */
const sendPushToUser = async (userId, { title, body, data = {}, clickAction = '/' }) => {
  try {
    const user = await User.findById(userId).select('fcmTokens role');
    if (!user || !user.fcmTokens || user.fcmTokens.length === 0) {
      return { success: false, reason: 'NO_USER_TOKENS' };
    }

    const tokens = user.fcmTokens.map((t) => t.token);
    return await sendPushNotification({
      tokens,
      title: title || 'Morya Security Service',
      body,
      data: { ...data, userId: String(userId) },
      clickAction: clickAction || (user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard')
    });
  } catch (error) {
    console.error(`Error sending push to user ${userId}:`, error);
    return { success: false, error: error.message };
  }
};

/**
 * Send push notification to Admin (phone & computer)
 */
const sendPushToAdmin = async ({ title, body, data = {}, clickAction = '/admin/dashboard' }) => {
  try {
    const admins = await User.find({ role: 'ADMIN' }).select('fcmTokens');
    const tokens = [];
    admins.forEach((admin) => {
      if (admin.fcmTokens && admin.fcmTokens.length > 0) {
        admin.fcmTokens.forEach((t) => tokens.push(t.token));
      }
    });

    if (tokens.length === 0) {
      console.log('ℹ️  No Admin FCM tokens registered yet. When Admin logs in and enables notifications, tokens will be saved.');
      return { success: false, reason: 'NO_ADMIN_TOKENS' };
    }

    return await sendPushNotification({
      tokens,
      title: title || 'Morya Security Service',
      body,
      data: { ...data, recipientRole: 'ADMIN' },
      clickAction: clickAction || '/admin/dashboard'
    });
  } catch (error) {
    console.error('Error sending push to Admin:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendPushNotification,
  sendPushToUser,
  sendPushToAdmin
};
