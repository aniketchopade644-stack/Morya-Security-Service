const nodemailer = require('nodemailer');

const PLACEHOLDER_RE = /^(your_|placeholder|example@|your_gmail|<your_|change_me|\s*$)/i;

const isRealEnvValue = (val) => {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_RE.test(trimmed);
};

const resolveSmtpPort = () => {
  const parsed = Number(process.env.SMTP_PORT);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 587;
};

const resolveSmtpSecure = (port) => {
  const rawSecure = (process.env.SMTP_SECURE || '').trim().toLowerCase();
  if (rawSecure === 'true') return true;
  if (rawSecure === 'false') return false;
  return port === 465;
};

/**
 * Resolve configured sender address.
 * Supports EMAIL_FROM (primary) and safely falls back to legacy SMTP_FROM or SMTP_USER.
 */
const getSenderAddress = () => {
  if (isRealEnvValue(process.env.EMAIL_FROM)) {
    return process.env.EMAIL_FROM.trim();
  }
  if (isRealEnvValue(process.env.SMTP_FROM)) {
    return process.env.SMTP_FROM.trim();
  }
  if (isRealEnvValue(process.env.SMTP_USER)) {
    return `"Morya Security Services" <${process.env.SMTP_USER.trim()}>`;
  }
  return '';
};

/**
 * Return non-sensitive SMTP readiness summary (never exposes credential values).
 */
const getEmailConfigStatus = () => {
  const allowNoAuth = (process.env.SMTP_ALLOW_NO_AUTH || '').trim().toLowerCase() === 'true';
  const missingFields = [];

  if (!isRealEnvValue(process.env.SMTP_HOST)) {
    missingFields.push('SMTP_HOST');
  }

  if (!allowNoAuth) {
    if (!isRealEnvValue(process.env.SMTP_USER)) {
      missingFields.push('SMTP_USER');
    }
    if (!isRealEnvValue(process.env.SMTP_PASS)) {
      missingFields.push('SMTP_PASS');
    }
  }

  if (!getSenderAddress()) {
    missingFields.push('EMAIL_FROM');
  }

  return {
    configured: missingFields.length === 0,
    missingFields
  };
};

/**
 * Determine whether SMTP email delivery is properly configured via env vars.
 * Never allows silent fake success when credentials are missing.
 */
const isEmailConfigured = () => getEmailConfigStatus().configured;

const createTransporter = () => {
  const configStatus = getEmailConfigStatus();
  if (!configStatus.configured) {
    const err = new Error(
      `SMTP email service is not configured. Missing environment variable(s): ${configStatus.missingFields.join(', ')}.`
    );
    err.code = 'EMAIL_NOT_CONFIGURED';
    throw err;
  }

  const host = process.env.SMTP_HOST.trim();
  const port = resolveSmtpPort();
  const secure = resolveSmtpSecure(port);
  const allowNoAuth = (process.env.SMTP_ALLOW_NO_AUTH || '').trim().toLowerCase() === 'true';

  const transportConfig = {
    host,
    port,
    secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  };

  if (!secure && port === 587 && host.toLowerCase().includes('gmail')) {
    transportConfig.requireTLS = true;
  }

  if (isRealEnvValue(process.env.SMTP_USER) && isRealEnvValue(process.env.SMTP_PASS)) {
    transportConfig.auth = {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim()
    };
  } else if (!allowNoAuth) {
    const err = new Error('SMTP authentication credentials (SMTP_USER / SMTP_PASS) are missing.');
    err.code = 'EMAIL_NOT_CONFIGURED';
    throw err;
  }

  if (process.env.SMTP_TLS_REJECT_UNAUTHORIZED === 'false') {
    transportConfig.tls = { rejectUnauthorized: false };
  }

  return nodemailer.createTransport(transportConfig);
};

/**
 * Classify low-level Nodemailer / SMTP errors into stable application error codes
 * without leaking secrets or internal stack details.
 */
const classifySmtpError = (err) => {
  if (err && err.code === 'EMAIL_NOT_CONFIGURED') {
    return err;
  }

  const rawCode = String(err?.code || '').toUpperCase();
  const responseCode = Number(err?.responseCode || 0);
  const msg = String(err?.message || '');

  const classified = new Error(msg || 'SMTP delivery failed.');

  if (
    rawCode === 'EAUTH' ||
    responseCode === 535 ||
    responseCode === 534 ||
    /invalid login|username and password not accepted|authentication failed/i.test(msg)
  ) {
    classified.code = 'SMTP_AUTH_FAILED';
    classified.message =
      'SMTP authentication failed. Please check SMTP_USER and SMTP_PASS (use a 16-character Gmail App Password).';
    return classified;
  }

  if (
    ['ESOCKET', 'ECONNECTION', 'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'EHOSTUNREACH', 'EDNS'].includes(
      rawCode
    ) ||
    /econnrefused|etimedout|enotfound|certificate|tls/i.test(msg)
  ) {
    classified.code = 'SMTP_CONNECTION_FAILED';
    classified.message =
      'Could not connect to SMTP server. Please check SMTP_HOST, SMTP_PORT, SMTP_SECURE, and network access.';
    return classified;
  }

  classified.code = 'EMAIL_DELIVERY_FAILED';
  classified.message = 'Failed to deliver verification email via SMTP.';
  return classified;
};

/**
 * Verify active SMTP connection and authentication handshake.
 */
const verifySmtpConnection = async () => {
  const transporter = createTransporter();
  try {
    await transporter.verify();
    return { ok: true };
  } catch (err) {
    throw classifySmtpError(err);
  }
};

const escapeHtml = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Send verification email to the requested new Admin email address.
 * Throws classified error if SMTP is unconfigured, connection fails, auth fails, or recipient is rejected.
 */
const sendAdminEmailVerification = async ({
  toEmail,
  verificationUrl,
  expiresInMinutes = 15
}) => {
  const transporter = createTransporter();
  const fromAddress = getSenderAddress();

  if (!fromAddress) {
    const err = new Error('Sender email address (EMAIL_FROM or SMTP_USER) is not configured.');
    err.code = 'EMAIL_NOT_CONFIGURED';
    throw err;
  }

  const safeEmail = escapeHtml(toEmail);
  const safeUrl = escapeHtml(verificationUrl);
  const ttl = Number(expiresInMinutes) || 15;

  const subject = 'Verify New Admin Email Address — Morya Security Services';

  const text = [
    'Morya Security Services — Admin Account Security',
    '',
    'A request was made to change the registered Admin login email address to:',
    toEmail,
    '',
    'To confirm and activate this new email address, open the verification link below:',
    verificationUrl,
    '',
    `This verification link will expire in ${ttl} minutes and can only be used once.`,
    '',
    'Until you complete verification, your current Admin email address remains unchanged.',
    'If you did not request this change, please ignore this email and secure your Admin password immediately.',
    '',
    '— Morya Security Services'
  ].join('\n');

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; background-color: #F3F6FA; padding: 24px; color: #263445;">
      <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #E2E8F0; border-radius: 12px; overflow: hidden;">
        <div style="background-color: #142B4A; color: #ffffff; padding: 20px 24px;">
          <h1 style="margin: 0; font-size: 18px; font-weight: 700;">Morya Security Services</h1>
          <p style="margin: 4px 0 0; font-size: 12px; color: #CBD5E1;">Administrative Account Verification / प्रशासक खाते पडताळणी</p>
        </div>
        <div style="padding: 24px; font-size: 14px; line-height: 1.6;">
          <p style="margin-top: 0;"><strong>Confirm New Admin Email Address</strong></p>
          <p>
            A request was submitted to update your Morya Security Services Administrator login email to
            <strong>${safeEmail}</strong>.
          </p>
          <p style="color: #475569; font-size: 13px;">
            मोर्या सिक्युरिटी सर्व्हिसेस प्रशासकीय खात्याचा लॉगिन ईमेल पत्ता <strong>${safeEmail}</strong> असा बदलण्याची विनंती प्राप्त झाली आहे.
          </p>
          <div style="margin: 24px 0; text-align: center;">
            <a href="${safeUrl}" style="display: inline-block; background-color: #142B4A; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 24px; border-radius: 8px;">
              Verify New Email Address / ईमेल पडताळणी करा
            </a>
          </div>
          <p style="font-size: 12px; color: #64748B;">
            Or copy and paste this URL into your browser:<br />
            <a href="${safeUrl}" style="color: #2457A7; word-break: break-all;">${safeUrl}</a>
          </p>
          <div style="margin-top: 20px; padding: 12px 14px; background-color: #FEF9EC; border: 1px solid #FDE68A; border-radius: 8px; font-size: 12px; color: #92400E;">
            <strong>Security Notice:</strong> This single-use link expires in ${ttl} minutes. Your email address will NOT change until verification succeeds. If you did not initiate this request, ignore this message.
          </div>
        </div>
        <div style="background-color: #F8FAFC; border-top: 1px solid #E2E8F0; padding: 14px 24px; font-size: 11px; color: #64748B; text-align: center;">
          Morya Security Services • Digital Security &amp; Bandobast Platform
        </div>
      </div>
    </div>
  `;

  let info;
  try {
    info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject,
      text,
      html
    });
  } catch (sendErr) {
    throw classifySmtpError(sendErr);
  }

  if (!info || !info.messageId) {
    const err = new Error('SMTP server did not return a delivery confirmation.');
    err.code = 'EMAIL_DELIVERY_FAILED';
    throw err;
  }

  if (Array.isArray(info.rejected) && info.rejected.length > 0) {
    const err = new Error('Verification email was rejected by the recipient mail server.');
    err.code = 'EMAIL_DELIVERY_FAILED';
    throw err;
  }

  return {
    messageId: info.messageId,
    accepted: info.accepted || [toEmail]
  };
};

/**
 * Best-effort security alert sent to the previous Admin email once email change completes.
 */
const sendPreviousEmailSecurityNotice = async ({ oldEmail, newEmail }) => {
  if (!isEmailConfigured() || !oldEmail || oldEmail === newEmail) return;
  try {
    const transporter = createTransporter();
    const fromAddress = getSenderAddress();
    if (!fromAddress) return;

    await transporter.sendMail({
      from: fromAddress,
      to: oldEmail,
      subject: 'Security Notice: Admin Email Address Changed — Morya Security Services',
      text: [
        'Morya Security Services — Security Alert',
        '',
        `Your Administrator account email was verified and changed from ${oldEmail} to ${newEmail}.`,
        'Future Admin logins must use the new email address.',
        '',
        'If you did not authorize this change, please contact platform support immediately.'
      ].join('\n')
    });
  } catch (err) {
    console.warn('Could not deliver security notice to previous email:', err.message);
  }
};

module.exports = {
  isEmailConfigured,
  getEmailConfigStatus,
  verifySmtpConnection,
  sendAdminEmailVerification,
  sendPreviousEmailSecurityNotice
};
