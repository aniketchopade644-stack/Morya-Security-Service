require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const AdminEmailChangeRequest = require('../models/AdminEmailChangeRequest');
const { ensureDesignatedAdmin } = require('../utils/ensureDesignatedAdmin');

async function migrateAdminEmail() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/morya_security';
  console.log('Connecting to configured MongoDB database...');
  await mongoose.connect(mongoUri);

  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_EMAIL.trim()) {
      throw new Error('ADMIN_EMAIL environment variable is required to run migration.');
    }

    const result = await ensureDesignatedAdmin();
    console.log(`✓ Migration status: ${result.status}`);

    // Clear stale unverified pending requests if an email update/promotion occurred
    if (result.adminId && (result.status === 'PROMOTED_DESIGNATED_ADMIN' || result.status === 'UPDATED_EXISTING_ADMIN_EMAIL')) {
      await AdminEmailChangeRequest.deleteMany({ adminId: result.adminId, status: 'PENDING' });
    }

    const finalAdmins = await User.find({ role: 'ADMIN' }).select('email role');
    console.log(`✓ Authorized ADMIN count: ${finalAdmins.length}`);
  } finally {
    await mongoose.connection.close();
  }
}

migrateAdminEmail()
  .then(() => {
    console.log('✅ Admin role/email migration complete.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Admin migration failed:', err.message);
    process.exit(1);
  });
