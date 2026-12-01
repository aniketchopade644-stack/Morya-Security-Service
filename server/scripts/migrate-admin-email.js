require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const AdminEmailChangeRequest = require('../models/AdminEmailChangeRequest');

const TARGET_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'aniketchopade644@gmail.com')
  .toLowerCase()
  .trim();

async function migrateAdminEmail() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/morya_security';
  console.log(`Connecting to MongoDB: ${mongoUri}`);
  await mongoose.connect(mongoUri);

  try {
    const admins = await User.find({ role: 'ADMIN' });
    if (admins.length === 0) {
      throw new Error('No existing ADMIN account found in MongoDB. Run seed.js first.');
    }
    if (admins.length > 1) {
      throw new Error(`Expected strictly 1 ADMIN account, found ${admins.length}. Aborting.`);
    }

    const admin = admins[0];
    const previousEmail = admin.email;

    // Ensure no non-admin account holds the target email
    const conflictingUser = await User.findOne({
      email: TARGET_ADMIN_EMAIL,
      _id: { $ne: admin._id }
    });
    if (conflictingUser) {
      throw new Error(
        `Email ${TARGET_ADMIN_EMAIL} already belongs to another user (${conflictingUser._id}). Aborting migration.`
      );
    }

    if (previousEmail.toLowerCase() !== TARGET_ADMIN_EMAIL) {
      // Update only the email field in-place; password hash, role, _id, and FCM tokens stay untouched
      await User.findOneAndUpdate(
        { _id: admin._id, role: 'ADMIN' },
        { $set: { email: TARGET_ADMIN_EMAIL } },
        { new: true, runValidators: true }
      );
      console.log(`✓ Updated single Admin email: ${previousEmail} -> ${TARGET_ADMIN_EMAIL}`);
    } else {
      console.log(`✓ Single Admin email already set to ${TARGET_ADMIN_EMAIL}`);
    }

    // Clear any stale pending email-change requests belonging to prior email
    await AdminEmailChangeRequest.deleteMany({ adminId: admin._id });

    const finalAdmins = await User.find({ role: 'ADMIN' }).select('email role');
    console.log(`✓ Authorized ADMIN count: ${finalAdmins.length} (${finalAdmins[0].email})`);
  } finally {
    await mongoose.connection.close();
  }
}

migrateAdminEmail()
  .then(() => {
    console.log('✅ Admin email migration complete.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Admin email migration failed:', err.message);
    process.exit(1);
  });
