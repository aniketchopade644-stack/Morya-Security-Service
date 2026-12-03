const User = require('../models/User');
const AdminEmailChangeRequest = require('../models/AdminEmailChangeRequest');

/**
 * Safely ensures the single designated ADMIN account matches the trusted
 * server-side ADMIN_EMAIL environment variable.
 *
 * Security guarantees:
 * - Only promotes an account whose email exactly matches process.env.ADMIN_EMAIL.
 * - Never promotes arbitrary users and never reads email/role from client input.
 * - Preserves the existing password hash when promoting USER -> ADMIN.
 * - Enforces strictly one ADMIN account without deleting unrelated user records.
 * - Preserves an email previously updated via verified AdminEmailChangeRequest.
 * - Idempotent: safe to run on every startup or manually multiple times.
 */
const ensureDesignatedAdmin = async ({ createIfMissing = false } = {}) => {
  const rawAdminEmail = process.env.ADMIN_EMAIL;
  if (typeof rawAdminEmail !== 'string' || !rawAdminEmail.trim()) {
    return { status: 'SKIPPED_NO_ENV' };
  }

  const designatedEmail = rawAdminEmail.trim().toLowerCase();

  // Do not revert if the Admin previously completed a verified in-app email change away from ADMIN_EMAIL
  const verifiedChange = await AdminEmailChangeRequest.findOne({
    currentEmail: designatedEmail,
    status: 'VERIFIED',
    used: true
  })
    .sort({ verifiedAt: -1 })
    .select('adminId newEmail');

  if (verifiedChange) {
    const activeMigratedAdmin = await User.findOne({
      _id: verifiedChange.adminId,
      email: verifiedChange.newEmail,
      role: 'ADMIN'
    }).select('_id role');
    if (activeMigratedAdmin) {
      return { status: 'PRESERVED_VERIFIED_EMAIL_CHANGE', adminId: activeMigratedAdmin._id };
    }
  }

  const existingAdmins = await User.find({ role: 'ADMIN' }).select('_id email role');
  const designatedUser = await User.findOne({ email: designatedEmail }).select('_id email role');

  // Case 1: Account matching trusted ADMIN_EMAIL exists
  if (designatedUser) {
    const wasPromoted = designatedUser.role !== 'ADMIN';
    if (wasPromoted) {
      await User.updateOne(
        { _id: designatedUser._id },
        { $set: { role: 'ADMIN' } }
      );
    }

    // Ensure strictly ONE ADMIN account without deleting any legacy accounts or records
    await User.updateMany(
      { role: 'ADMIN', _id: { $ne: designatedUser._id } },
      { $set: { role: 'USER' } }
    );

    return {
      status: wasPromoted ? 'PROMOTED_DESIGNATED_ADMIN' : 'ALREADY_CONFIGURED',
      adminId: designatedUser._id
    };
  }

  // Case 2: No user holds designatedEmail yet, but a prior ADMIN exists -> migrate email in-place
  if (existingAdmins.length >= 1) {
    const primaryAdmin = existingAdmins[0];
    await User.updateOne(
      { _id: primaryAdmin._id },
      { $set: { email: designatedEmail } }
    );
    if (existingAdmins.length > 1) {
      await User.updateMany(
        { role: 'ADMIN', _id: { $ne: primaryAdmin._id } },
        { $set: { role: 'USER' } }
      );
    }
    return { status: 'UPDATED_EXISTING_ADMIN_EMAIL', adminId: primaryAdmin._id };
  }

  // Case 3: Fresh database initialization (only if explicit env ADMIN_PASSWORD is provided)
  if (createIfMissing && typeof process.env.ADMIN_PASSWORD === 'string' && process.env.ADMIN_PASSWORD.trim()) {
    const adminMobile = (process.env.ADMIN_MOBILE || '8766895605').trim();
    const adminName = (process.env.ADMIN_NAME || 'Morya Admin (Ajay Kadam)').trim();
    const created = await User.create({
      name: adminName,
      email: designatedEmail,
      mobile: adminMobile,
      password: process.env.ADMIN_PASSWORD.trim(),
      role: 'ADMIN',
      address: 'Ropale, Tal. Pandharpur, Dist. Solapur, Maharashtra'
    });
    return { status: 'CREATED_INITIAL_ADMIN', adminId: created._id };
  }

  return { status: 'NO_MATCHING_ACCOUNT' };
};

module.exports = { ensureDesignatedAdmin };
