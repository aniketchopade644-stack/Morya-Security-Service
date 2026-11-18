const admin = require('firebase-admin');
const { getMessaging } = require('firebase-admin/messaging');
const path = require('path');
const fs = require('fs');

let firebaseApp = null;
let messagingService = null;
let isConfigured = false;

try {
  // Check if an app is already initialized
  const existingApps = admin.getApps();
  if (existingApps && existingApps.length > 0) {
    firebaseApp = existingApps[0];
    messagingService = getMessaging(firebaseApp);
    isConfigured = true;
  } else {
    // 1. Try environment variables
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (projectId && clientEmail && rawPrivateKey) {
      const privateKey = rawPrivateKey.replace(/\\n/g, '\n');
      firebaseApp = admin.initializeApp({
        credential: admin.cert({
          projectId,
          clientEmail,
          privateKey
        })
      });
      messagingService = getMessaging(firebaseApp);
      isConfigured = true;
      console.log('✅ Firebase Admin SDK initialized using environment variables.');
    } else {
      // 2. Try service account file paths
      const possiblePaths = [
        process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH,
        path.join(__dirname, 'firebase-service-account.json'),
        path.join(__dirname, '..', 'firebase-service-account.json')
      ].filter(Boolean);

      let serviceAccountPath = null;
      for (const p of possiblePaths) {
        if (fs.existsSync(p)) {
          serviceAccountPath = p;
          break;
        }
      }

      if (serviceAccountPath) {
        const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
        firebaseApp = admin.initializeApp({
          credential: admin.cert(serviceAccount)
        });
        messagingService = getMessaging(firebaseApp);
        isConfigured = true;
        console.log(`✅ Firebase Admin SDK initialized from: ${serviceAccountPath}`);
      } else {
        console.warn('⚠️  [FCM] Firebase credentials not configured in server/.env or service account file.');
        console.warn('⚠️  Push notifications will be simulated and recorded in MongoDB until credentials are provided.');
      }
    }
  }
} catch (error) {
  console.error('❌ Error initializing Firebase Admin SDK:', error.message);
  isConfigured = false;
  firebaseApp = null;
  messagingService = null;
}

const getFirebaseAdmin = () => admin;
const getFirebaseMessaging = () => (isConfigured ? messagingService : null);
const isFirebaseConfigured = () => isConfigured;

module.exports = {
  admin,
  firebaseApp,
  getFirebaseAdmin,
  getFirebaseMessaging,
  isFirebaseConfigured
};
