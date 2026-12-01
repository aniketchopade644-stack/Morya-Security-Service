const express = require('express');
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const router = express.Router();

const User = require('../models/User');
const AdminEmailChangeRequest = require('../models/AdminEmailChangeRequest');
const { authenticateUser, adminOnly } = require('../middleware/auth');
const {
  isEmailConfigured,
  getEmailConfigStatus,
  sendAdminEmailVerification,
  sendPreviousEmailSecurityNotice
} = require('../utils/email');
const { sendAdminNotification } = require('../utils/notify');

const EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const isValidEmail = (email) => {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  if (/[\r\n\0\s]/.test(trimmed)) return false;
  return EMAIL_REGEX.test(trimmed);
};

const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex');

const getTokenTtlMinutes = () => {
  const parsed = Number(process.env.ADMIN_EMAIL_CHANGE_TOKEN_TTL_MINUTES);
  if (!Number.isFinite(parsed) || parsed <= 0) return 15;
  return Math.min(120, Math.max(1, parsed));
};

// Dedicated rate limiters to prevent repeated/abusive attempts
const requestChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many email change attempts. Please wait 15 minutes and try again.'
  }
});

const verifyTokenLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many verification attempts. Please try again later.'
  }
});

// @desc    Get current Admin email status and any active pending email change request
// @route   GET /api/admin/email-change/status
// @access  Private (Admin only)
router.get('/status', authenticateUser, adminOnly, async (req, res) => {
  try {
    const adminUser = await User.findById(req.user._id).select('email role');
    if (!adminUser || adminUser.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'Forbidden. Admin privileges required.'
      });
    }

    const now = new Date();
    // Auto-expire any stale pending requests
    await AdminEmailChangeRequest.updateMany(
      { adminId: adminUser._id, status: 'PENDING', expiresAt: { $lte: now } },
      { $set: { status: 'EXPIRED' } }
    );

    const pending = await AdminEmailChangeRequest.findOne({
      adminId: adminUser._id,
      status: 'PENDING',
      used: false,
      expiresAt: { $gt: now }
    })
      .sort({ createdAt: -1 })
      .select('newEmail expiresAt createdAt -_id');

    const emailStatus = getEmailConfigStatus();

    return res.json({
      success: true,
      currentEmail: adminUser.email,
      emailConfigured: emailStatus.configured,
      missingEmailConfigFields: emailStatus.missingFields,
      pendingRequest: pending || null
    });
  } catch (error) {
    console.error('Admin email-change status error:', error);
    return res.status(500).json({
      success: false,
      code: 'SERVER_ERROR',
      message: 'Failed to retrieve email change status.'
    });
  }
});

// @desc    Request Admin email address change (sends single-use verification link to new email)
// @route   POST /api/admin/email-change/request
// @access  Private (Admin only)
router.post('/request', requestChangeLimiter, authenticateUser, adminOnly, async (req, res) => {
  let createdRequestId = null;

  try {
    const { newEmail, confirmNewEmail, currentPassword } = req.body || {};

    if (
      typeof newEmail !== 'string' ||
      typeof confirmNewEmail !== 'string' ||
      typeof currentPassword !== 'string' ||
      !newEmail.trim() ||
      !confirmNewEmail.trim() ||
      !currentPassword
    ) {
      return res.status(400).json({
        success: false,
        code: 'MISSING_FIELDS',
        message: 'New email, confirm new email, and current password are required.'
      });
    }

    if (!isValidEmail(newEmail)) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_EMAIL',
        message: 'Please provide a valid email address.'
      });
    }

    const normalizedNewEmail = newEmail.trim().toLowerCase();
    const normalizedConfirmEmail = confirmNewEmail.trim().toLowerCase();

    if (normalizedNewEmail !== normalizedConfirmEmail) {
      return res.status(400).json({
        success: false,
        code: 'EMAIL_MISMATCH',
        message: 'New email address and confirmation email address do not match.'
      });
    }

    // Always re-load authoritative Admin record directly from MongoDB (never trust client email/role)
    const adminUser = await User.findById(req.user._id);
    if (!adminUser || adminUser.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'Forbidden. Only the authorized Admin account can perform this action.'
      });
    }

    // Verify current password using existing bcrypt password verification
    const isPasswordValid = await adminUser.matchPassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_PASSWORD',
        message: 'Current password is incorrect.'
      });
    }

    if (normalizedNewEmail === adminUser.email.toLowerCase()) {
      return res.status(400).json({
        success: false,
        code: 'SAME_AS_CURRENT_EMAIL',
        message: 'New email address must be different from your current registered email.'
      });
    }

    // Ensure the new email is not already registered on any account
    const duplicateUser = await User.findOne({ email: normalizedNewEmail }).select('_id');
    if (duplicateUser) {
      return res.status(409).json({
        success: false,
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'This email address is already registered.'
      });
    }

    // Do NOT silently simulate or pretend an email was sent when SMTP is unconfigured
    const emailConfigStatus = getEmailConfigStatus();
    if (!emailConfigStatus.configured) {
      return res.status(503).json({
        success: false,
        code: 'EMAIL_NOT_CONFIGURED',
        missingFields: emailConfigStatus.missingFields,
        message: `Email delivery service is not configured on the server. Missing environment variable(s): ${emailConfigStatus.missingFields.join(', ')}.`
      });
    }

    // Generate cryptographically random single-use 256-bit verification token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const ttlMinutes = getTokenTtlMinutes();
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

    const requestRecord = await AdminEmailChangeRequest.create({
      adminId: adminUser._id,
      currentEmail: adminUser.email.toLowerCase(),
      newEmail: normalizedNewEmail,
      tokenHash,
      status: 'PENDING',
      used: false,
      expiresAt,
      requestedIp: req.ip || '',
      requestedUserAgent: req.headers['user-agent'] || ''
    });
    createdRequestId = requestRecord._id;

    const baseClientUrl = (process.env.CLIENT_URL || 'http://localhost:5173')
      .trim()
      .replace(/\/+$/, '');
    const verificationUrl = `${baseClientUrl}/admin/verify-email?token=${encodeURIComponent(rawToken)}`;

    try {
      await sendAdminEmailVerification({
        toEmail: normalizedNewEmail,
        verificationUrl,
        expiresInMinutes: ttlMinutes
      });
    } catch (mailError) {
      console.error('Failed to send Admin verification email:', mailError.message);
      // Clean up unsent verification request so nothing orphaned remains active
      await AdminEmailChangeRequest.findByIdAndDelete(createdRequestId).catch(() => {});
      createdRequestId = null;

      const errorCode = mailError.code || 'EMAIL_DELIVERY_FAILED';
      const isNotConfigured = errorCode === 'EMAIL_NOT_CONFIGURED';
      return res.status(isNotConfigured ? 503 : 502).json({
        success: false,
        code: errorCode,
        message: isNotConfigured
          ? 'Email delivery service is not configured on the server.'
          : errorCode === 'SMTP_AUTH_FAILED'
          ? 'SMTP authentication failed. Check SMTP_USER and SMTP_PASS (Gmail App Password) in server/.env.'
          : errorCode === 'SMTP_CONNECTION_FAILED'
          ? 'Could not connect to SMTP server. Check SMTP_HOST, SMTP_PORT, and SMTP_SECURE settings.'
          : 'Unable to deliver verification email. Please verify SMTP settings and recipient address, then try again.'
      });
    }

    // Cancel any previous unverified pending requests now that the new email succeeded
    await AdminEmailChangeRequest.updateMany(
      {
        adminId: adminUser._id,
        _id: { $ne: requestRecord._id },
        status: 'PENDING'
      },
      {
        $set: {
          status: 'CANCELLED',
          cancelledAt: new Date()
        }
      }
    );

    return res.status(200).json({
      success: true,
      code: 'VERIFICATION_EMAIL_SENT',
      message:
        'Verification email sent to the new email address. Please verify via the link in your email to complete the update.',
      pendingRequest: {
        newEmail: normalizedNewEmail,
        expiresAt
      }
    });
  } catch (error) {
    if (createdRequestId) {
      await AdminEmailChangeRequest.findByIdAndDelete(createdRequestId).catch(() => {});
    }
    console.error('Admin email-change request error:', error);
    return res.status(500).json({
      success: false,
      code: 'SERVER_ERROR',
      message: 'Failed to process email change request.'
    });
  }
});

// @desc    Cancel active pending Admin email change request
// @route   DELETE /api/admin/email-change/pending
// @access  Private (Admin only)
router.delete('/pending', authenticateUser, adminOnly, async (req, res) => {
  try {
    const adminUser = await User.findById(req.user._id).select('role');
    if (!adminUser || adminUser.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'Forbidden. Admin privileges required.'
      });
    }

    await AdminEmailChangeRequest.updateMany(
      { adminId: adminUser._id, status: 'PENDING', used: false },
      { $set: { status: 'CANCELLED', cancelledAt: new Date() } }
    );

    return res.json({
      success: true,
      code: 'PENDING_REQUEST_CANCELLED',
      message: 'Pending email change request has been cancelled.'
    });
  } catch (error) {
    console.error('Cancel pending email-change error:', error);
    return res.status(500).json({
      success: false,
      code: 'SERVER_ERROR',
      message: 'Failed to cancel pending email change request.'
    });
  }
});

// @desc    Verify single-use email token and update the existing Admin email in MongoDB
// @route   POST /api/admin/email-change/verify
// @access  Token-verified (single-use cryptographic token emailed to new address)
router.post('/verify', verifyTokenLimiter, async (req, res) => {
  try {
    const rawToken = req.body?.token;

    if (typeof rawToken !== 'string' || !/^[a-f0-9]{64}$/i.test(rawToken.trim())) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Invalid verification token.'
      });
    }

    const tokenHash = hashToken(rawToken.trim().toLowerCase());
    const requestRecord = await AdminEmailChangeRequest.findOne({ tokenHash });

    if (!requestRecord) {
      return res.status(400).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Verification token is invalid or does not exist.'
      });
    }

    if (requestRecord.used || requestRecord.status === 'VERIFIED') {
      return res.status(400).json({
        success: false,
        code: 'TOKEN_ALREADY_USED',
        message: 'This verification link has already been used.'
      });
    }

    if (requestRecord.status === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        code: 'TOKEN_CANCELLED',
        message: 'This verification request has been cancelled or superseded.'
      });
    }

    const now = new Date();
    if (requestRecord.status === 'EXPIRED' || requestRecord.expiresAt <= now) {
      if (requestRecord.status === 'PENDING') {
        requestRecord.status = 'EXPIRED';
        await requestRecord.save().catch(() => {});
      }
      return res.status(400).json({
        success: false,
        code: 'TOKEN_EXPIRED',
        message: 'This verification link has expired. Please request a new email change.'
      });
    }

    // Verify target Admin account exists and strictly has ADMIN role
    const adminUser = await User.findById(requestRecord.adminId);
    if (!adminUser || adminUser.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        code: 'FORBIDDEN',
        message: 'Authorization denied for this account.'
      });
    }

    // Re-check duplicate email right before committing (TOCTOU prevention)
    const duplicateUser = await User.findOne({
      email: requestRecord.newEmail,
      _id: { $ne: adminUser._id }
    }).select('_id');
    if (duplicateUser) {
      requestRecord.status = 'CANCELLED';
      requestRecord.cancelledAt = now;
      await requestRecord.save().catch(() => {});
      return res.status(409).json({
        success: false,
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'This email address is already registered to another account.'
      });
    }

    // Atomic single-use claim to prevent concurrent replay race conditions
    const claimed = await AdminEmailChangeRequest.findOneAndUpdate(
      {
        _id: requestRecord._id,
        used: false,
        status: 'PENDING',
        expiresAt: { $gt: now }
      },
      {
        $set: {
          used: true,
          status: 'VERIFIED',
          verifiedAt: now,
          verifiedIp: req.ip || ''
        }
      },
      { new: true }
    );

    if (!claimed) {
      return res.status(400).json({
        success: false,
        code: 'TOKEN_ALREADY_USED',
        message: 'This verification token is invalid, expired, or has already been used.'
      });
    }

    const previousEmail = adminUser.email;

    try {
      // Update existing Admin email in-place without modifying role, password, or FCM tokens
      adminUser.email = claimed.newEmail;
      await adminUser.save();
    } catch (saveError) {
      // Handle rare duplicate key race condition on save
      if (saveError && saveError.code === 11000) {
        return res.status(409).json({
          success: false,
          code: 'EMAIL_ALREADY_EXISTS',
          message: 'This email address is already registered.'
        });
      }
      throw saveError;
    }

    // Cancel any other pending requests for this Admin
    await AdminEmailChangeRequest.updateMany(
      {
        adminId: adminUser._id,
        _id: { $ne: claimed._id },
        status: 'PENDING'
      },
      {
        $set: {
          status: 'CANCELLED',
          cancelledAt: now
        }
      }
    ).catch(() => {});

    // Record in-app MongoDB/FCM notification (does not block completion on error)
    sendAdminNotification({
      type: 'ADMIN_EMAIL_CHANGED',
      title: 'Admin Email Address Updated',
      titleMarathi: 'प्रशासक ईमेल पत्ता अद्ययावत झाला',
      message: 'Your Admin login email address was successfully verified and updated. Use the new email address for future logins.',
      messageMarathi: 'तुमचा प्रशासकीय लॉगिन ईमेल पत्ता यशस्वीरित्या पडताळला व बदलला गेला आहे. पुढील लॉगिनसाठी नवीन ईमेल वापरा.'
    }).catch(() => {});

    // Best-effort security notice to previous email inbox
    sendPreviousEmailSecurityNotice({
      oldEmail: previousEmail,
      newEmail: claimed.newEmail
    }).catch(() => {});

    return res.json({
      success: true,
      code: 'EMAIL_VERIFIED',
      message:
        'Admin email address verified and updated successfully. You can now log in using your new email address.'
    });
  } catch (error) {
    console.error('Admin email verification error:', error);
    return res.status(500).json({
      success: false,
      code: 'SERVER_ERROR',
      message: 'Server error while verifying email change.'
    });
  }
});

module.exports = router;
