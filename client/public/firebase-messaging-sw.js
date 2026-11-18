/* eslint-disable no-undef */
// Service Worker for Morya Security Service - Background Push Notifications
// Works on both Computer (Desktop) and Android Phone browsers even when website is closed.

// Import Firebase scripts for compat service worker messaging
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.13.0/firebase-messaging-compat.js');

// Default Branding Configuration
const NOTIFICATION_BRANDING = {
  title: 'Morya Security Service',
  icon: '/morya-logo.png',
  badge: '/favicon.png'
};

// Initialize Firebase Messaging if configuration message received or cached
let isFirebaseInitialized = false;

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'FIREBASE_CONFIG' && !isFirebaseInitialized) {
    try {
      firebase.initializeApp(event.data.config);
      const messaging = firebase.messaging();
      messaging.onBackgroundMessage((payload) => {
        const title = (payload.notification && payload.notification.title) || NOTIFICATION_BRANDING.title;
        const options = {
          body: (payload.notification && payload.notification.body) || 'New update from Morya Security Service.',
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
    } catch (e) {
      console.warn('[SW] Firebase compat init in SW:', e.message);
    }
  }
});

// Standard Push Event Fallback (guarantees push works even without foreground config message)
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

// Handle Notification Click: focus open tab or open requested page
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = (event.notification.data && event.notification.data.url) ? event.notification.data.url : '/';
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
