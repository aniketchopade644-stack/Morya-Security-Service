/* eslint-disable no-undef */
// Service Worker for Morya Security Service - Background Push Notifications
// Works on both Computer (Desktop) and Android Phone browsers even when website is closed.

// Import Firebase scripts for compat service worker messaging
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

// ─────────────────────────────────────────────────────────────────────────────
// FIREBASE PUBLIC CONFIGURATION
// These are the same public values as in client/src/firebase/firebaseConfig.js.
// Service workers cannot import ES modules, so the config is duplicated here.
// All these values are INTENTIONALLY PUBLIC — they do NOT include private keys.
//
// HOW TO FILL:
//   Firebase Console → Project Settings → General → Your Web App → firebaseConfig
//   Then paste the same values here AND in client/src/firebase/firebaseConfig.js
// ─────────────────────────────────────────────────────────────────────────────
const FIREBASE_SW_CONFIG = {
  apiKey: '',              // e.g. "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
  authDomain: 'morya-security-service.firebaseapp.com',
  projectId: 'morya-security-service',
  storageBucket: 'morya-security-service.firebasestorage.app',
  messagingSenderId: '', // e.g. "123456789012"
  appId: '',             // e.g. "1:123456789012:web:abcdef1234567890"
};

// Default Branding Configuration
const NOTIFICATION_BRANDING = {
  title: 'Morya Security Service',
  icon: '/morya-logo.png',
  badge: '/favicon.png'
};

// ─────────────────────────────────────────────────────────────────────────────
// Initialize Firebase at SW install time (not waiting for postMessage)
// This ensures background push works even on first load / fresh SW install.
// ─────────────────────────────────────────────────────────────────────────────
let isFirebaseInitialized = false;

const tryInitFirebase = (config) => {
  if (isFirebaseInitialized) return true;
  if (!config || !config.apiKey || !config.projectId || !config.messagingSenderId) return false;

  try {
    // Check if already initialized (avoid duplicate app error on SW update)
    if (!firebase.apps || firebase.apps.length === 0) {
      firebase.initializeApp(config);
    }
    const messaging = firebase.messaging();
    messaging.onBackgroundMessage((payload) => {
      const title =
        (payload.notification && payload.notification.title) || NOTIFICATION_BRANDING.title;
      const options = {
        body:
          (payload.notification && payload.notification.body) ||
          'New update from Morya Security Service.',
        icon: NOTIFICATION_BRANDING.icon,
        badge: NOTIFICATION_BRANDING.badge,
        vibrate: [200, 100, 200],
        data: {
          url: (payload.data && payload.data.url) || '/dashboard'
        },
        requireInteraction: true
      };
      return self.registration.showNotification(title, options);
    });
    isFirebaseInitialized = true;
    console.log('[SW] Firebase messaging initialized successfully.');
    return true;
  } catch (e) {
    console.warn('[SW] Firebase compat init failed:', e.message);
    return false;
  }
};

// Try to initialize with the static config embedded above
// (Works immediately — no postMessage needed)
self.addEventListener('install', () => {
  tryInitFirebase(FIREBASE_SW_CONFIG);
  self.skipWaiting(); // Activate updated SW immediately
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim()); // Take control of existing pages immediately
});

// Also accept dynamic config via postMessage (for forward compatibility /
// when SW is running but static config is not yet filled in).
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG') {
    // Only use postMessage config if static config is not ready
    if (!isFirebaseInitialized) {
      tryInitFirebase(event.data.config);
    }
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Standard Push Event Fallback
// Guarantees push notifications display even when Firebase compat is not used
// or when the browser sends a raw Web Push (without Firebase envelope).
// ─────────────────────────────────────────────────────────────────────────────
self.addEventListener('push', (event) => {
  let title = NOTIFICATION_BRANDING.title;
  let body = 'New notification received. Please log in to review.';
  let targetUrl = '/';

  if (event.data) {
    try {
      const payload = event.data.json();
      if (payload.notification) {
        title = payload.notification.title || title;
        body = payload.notification.body || body;
      }
      if (payload.data) {
        targetUrl = payload.data.url || payload.data.click_action || targetUrl;
        if (!payload.notification && payload.data.title) {
          title = payload.data.title;
        }
        if (!payload.notification && payload.data.body) {
          body = payload.data.body;
        }
      }
    } catch (err) {
      body = event.data.text() || body;
    }
  }

  const options = {
    body,
    icon: NOTIFICATION_BRANDING.icon,
    badge: NOTIFICATION_BRANDING.badge,
    vibrate: [200, 100, 200],
    data: {
      url: targetUrl
    },
    requireInteraction: true
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// ─────────────────────────────────────────────────────────────────────────────
// Handle Notification Click: focus open tab or open requested page
// ─────────────────────────────────────────────────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen =
    event.notification.data && event.notification.data.url
      ? event.notification.data.url
      : '/';
  const fullTargetUrl = new URL(urlToOpen, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Check if a tab for this site is already open
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          client.navigate(fullTargetUrl);
          return client.focus();
        }
      }
      // If no tab open, open a new window
      if (clients.openWindow) {
        return clients.openWindow(fullTargetUrl);
      }
    })
  );
});
