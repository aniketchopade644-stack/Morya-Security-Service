import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';
import { notificationService } from '../services/api';
import { FIREBASE_PUBLIC_CONFIG, FIREBASE_VAPID_KEY, isFirebasePublicConfigReady } from './firebaseConfig';

let messagingInstance = null;
let cachedConfig = null;
let swRegistration = null;

/**
 * Fetch Firebase config — priority order:
 * 1. Static firebaseConfig.js (filled by developer — no env file needed)
 * 2. Vite env variables (VITE_FIREBASE_* in client/.env)
 * 3. Backend API fallback (/api/notifications/firebase-config)
 */
export const getFirebaseConfig = async () => {
  if (cachedConfig) return cachedConfig;

  // 1. Static config file (highest priority — developer fills firebaseConfig.js)
  if (isFirebasePublicConfigReady()) {
    cachedConfig = { ...FIREBASE_PUBLIC_CONFIG, vapidKey: FIREBASE_VAPID_KEY };
    return cachedConfig;
  }

  // 2. Check Vite env variables
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY
  };

  if (envConfig.apiKey && envConfig.projectId) {
    cachedConfig = envConfig;
    return cachedConfig;
  }

  // 3. Fallback to server config endpoint
  try {
    const res = await notificationService.getFirebaseConfig();
    if (res.data?.success && res.data.config?.projectId) {
      cachedConfig = res.data.config;
      return cachedConfig;
    }
  } catch (err) {
    console.warn('[FCM] Could not fetch server Firebase config:', err.message);
  }

  return null;
};

/**
 * Check if the current browser environment supports Web Push notifications
 */
export const checkPushSupport = () => {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'Notification' in window &&
    'PushManager' in window
  );
};

/**
 * Initialize Service Worker and Firebase Messaging
 */
export const initFirebaseMessaging = async () => {
  if (!checkPushSupport()) {
    return { supported: false, reason: 'NOT_SUPPORTED_IN_BROWSER' };
  }

  const supported = await isSupported().catch(() => false);
  if (!supported) {
    return { supported: false, reason: 'FIREBASE_MESSAGING_UNSUPPORTED' };
  }

  try {
    // Register Service Worker
    if (!swRegistration) {
      swRegistration = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
        scope: '/'
      });
    }

    const config = await getFirebaseConfig();
    if (!config || !config.apiKey || !config.projectId) {
      return { supported: true, configured: false, registration: swRegistration };
    }

    // Send config to active service worker for background compatibility
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'FIREBASE_CONFIG',
        config
      });
    }

    // Initialize Firebase client app
    const app = getApps().length > 0 ? getApp() : initializeApp(config);
    messagingInstance = getMessaging(app);

    return {
      supported: true,
      configured: true,
      messaging: messagingInstance,
      registration: swRegistration,
      vapidKey: config.vapidKey
    };
  } catch (error) {
    console.error('[FCM] Initialization error:', error);
    return { supported: true, configured: false, error: error.message };
  }
};

/**
 * Request notification permission and retrieve the FCM device token
 */
export const requestDeviceToken = async () => {
  if (!checkPushSupport()) {
    throw new Error('Push notifications are not supported on this browser or platform.');
  }

  // Request browser permission
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return { granted: false, permission };
  }

  const initResult = await initFirebaseMessaging();
  if (!initResult.configured || !messagingInstance) {
    // If Firebase keys aren't configured yet, browser permission is still granted
    return {
      granted: true,
      permission: 'granted',
      token: null,
      message: 'Notification permission granted. Awaiting Firebase configuration keys.'
    };
  }

  try {
    const token = await getToken(messagingInstance, {
      serviceWorkerRegistration: initResult.registration,
      vapidKey: initResult.vapidKey || undefined
    });

    return { granted: true, permission: 'granted', token };
  } catch (error) {
    console.error('[FCM] getToken failed:', error);
    throw error;
  }
};

/**
 * Set up foreground message listener
 */
export const setupForegroundListener = (callback) => {
  if (!messagingInstance) return () => {};
  try {
    return onMessage(messagingInstance, (payload) => {
      console.log('🔔 [Foreground Notification received]:', payload);
      if (typeof callback === 'function') {
        callback(payload);
      }
    });
  } catch (error) {
    console.warn('[FCM] Failed to attach foreground listener:', error.message);
    return () => {};
  }
};
