/**
 * Firebase Web SDK Public Configuration — Morya Security Service
 *
 * These values are INTENTIONALLY PUBLIC by Firebase design.
 * They are safe to include in frontend source code and version control.
 * Security is enforced by Firebase Security Rules, NOT by keeping these secret.
 *
 * HOW TO FILL THESE VALUES:
 * 1. Go to https://console.firebase.google.com
 * 2. Select your project: morya-security-service
 * 3. Click the gear icon ⚙️ → Project Settings → General tab
 * 4. Scroll down to "Your apps" → select your Web App
 * 5. Copy the firebaseConfig object values into the fields below
 *
 * VAPID KEY:
 * Project Settings → Cloud Messaging tab → Web Push certificates → Key pair (Generate if not exists)
 *
 * DO NOT put FIREBASE_PRIVATE_KEY or FIREBASE_CLIENT_EMAIL here — those stay in server/.env only.
 */

export const FIREBASE_PUBLIC_CONFIG = {
  apiKey: '',              // Firebase Console → Project Settings → General → apiKey
  authDomain: 'morya-security-service.firebaseapp.com', // Usually {projectId}.firebaseapp.com
  projectId: 'morya-security-service',
  storageBucket: 'morya-security-service.firebasestorage.app', // Usually {projectId}.firebasestorage.app
  messagingSenderId: '', // Firebase Console → Project Settings → General → messagingSenderId
  appId: '',             // Firebase Console → Project Settings → General → appId
};

/**
 * VAPID Key for Web Push (required for getToken())
 * Firebase Console → Project Settings → Cloud Messaging → Web Push certificates → Key pair
 */
export const FIREBASE_VAPID_KEY = '';

/**
 * Returns true only when ALL required public config fields are filled in.
 * The app works with MongoDB-based in-app notifications even when this returns false.
 */
export const isFirebasePublicConfigReady = () =>
  !!(
    FIREBASE_PUBLIC_CONFIG.apiKey &&
    FIREBASE_PUBLIC_CONFIG.projectId &&
    FIREBASE_PUBLIC_CONFIG.messagingSenderId &&
    FIREBASE_PUBLIC_CONFIG.appId &&
    FIREBASE_VAPID_KEY
  );
