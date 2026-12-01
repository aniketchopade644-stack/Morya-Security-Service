require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const assert = require('assert');
const net = require('net');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');

const User = require('../models/User');
const AdminEmailChangeRequest = require('../models/AdminEmailChangeRequest');
const Notification = require('../models/Notification');
const Service = require('../models/Service');
const SecurityRequest = require('../models/SecurityRequest');
const ServiceEstimate = require('../models/ServiceEstimate');
const authRoutes = require('../routes/authRoutes');
const adminRoutes = require('../routes/adminRoutes');
const adminEmailRoutes = require('../routes/adminEmailRoutes');
const notificationRoutes = require('../routes/notificationRoutes');

/**
 * Minimal in-process RFC-compliant SMTP test server to verify real Nodemailer delivery
 * without modifying production code or requiring external credentials.
 */
const startLocalSmtpServer = () => {
  const capturedEmails = [];

  const server = net.createServer((socket) => {
    const authRejected = { value: false };
    let buffer = '';
    let inData = false;
    let currentMail = { mailFrom: '', rcptTo: [], rawData: '' };

    socket.write('220 localhost ESMTP MoryaTestSMTP\r\n');

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');

      if (inData) {
        const endIdx = buffer.indexOf('\r\n.\r\n');
        if (endIdx !== -1) {
          currentMail.rawData += buffer.slice(0, endIdx);
          buffer = buffer.slice(endIdx + 5);
          inData = false;
          capturedEmails.push({ ...currentMail });
          socket.write('250 2.0.0 OK queued\r\n');
        } else {
          return;
        }
      }

      let nlIdx;
      while ((nlIdx = buffer.indexOf('\r\n')) !== -1) {
        const line = buffer.slice(0, nlIdx);
        buffer = buffer.slice(nlIdx + 2);
        const upper = line.toUpperCase();

        if (upper.startsWith('EHLO') || upper.startsWith('HELO')) {
          socket.write('250-localhost Hello\r\n250 AUTH PLAIN LOGIN\r\n');
        } else if (upper.startsWith('AUTH PLAIN')) {
          const b64 = line.slice(10).trim();
          const decoded = b64 ? Buffer.from(b64, 'base64').toString('utf8') : '';
          if (decoded.includes('bad_app_password')) {
            authRejected.value = true;
            socket.write('535 5.7.8 Username and Password not accepted\r\n');
          } else {
            socket.write('235 2.7.0 Authentication successful\r\n');
          }
        } else if (upper.startsWith('AUTH LOGIN')) {
          socket.write('334 VXNlcm5hbWU6\r\n');
        } else if (upper.startsWith('MAIL FROM:')) {
          if (authRejected.value) {
            socket.write('530 5.7.0 Authentication required\r\n');
            continue;
          }
          currentMail.mailFrom = line.slice(10).trim();
          socket.write('250 2.1.0 OK\r\n');
        } else if (upper.startsWith('RCPT TO:')) {
          currentMail.rcptTo.push(line.slice(8).trim());
          socket.write('250 2.1.5 OK\r\n');
        } else if (upper === 'DATA') {
          inData = true;
          socket.write('354 Start mail input; end with <CRLF>.<CRLF>\r\n');
          const endIdx = buffer.indexOf('\r\n.\r\n');
          if (endIdx !== -1) {
            currentMail.rawData += buffer.slice(0, endIdx);
            buffer = buffer.slice(endIdx + 5);
            inData = false;
            capturedEmails.push({ ...currentMail });
            socket.write('250 2.0.0 OK queued\r\n');
          } else {
            break;
          }
        } else if (upper === 'QUIT') {
          socket.write('221 2.0.0 Bye\r\n');
          socket.end();
        } else if (upper === 'RSET') {
          currentMail = { mailFrom: '', rcptTo: [], rawData: '' };
          socket.write('250 2.0.0 OK\r\n');
        } else if (/^[A-Za-z0-9+/=]+$/.test(line.trim())) {
          // AUTH LOGIN step handling
          const decoded = Buffer.from(line.trim(), 'base64').toString('utf8');
          if (decoded === 'bad_app_password') {
            authRejected.value = true;
            socket.write('535 5.7.8 Username and Password not accepted\r\n');
          } else {
            socket.write('235 2.7.0 Authentication successful\r\n');
          }
        } else {
          socket.write('250 OK\r\n');
        }
      }
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port, capturedEmails });
    });
  });
};

const requestJson = (baseUrl, method, path, body = null, token = null) => {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const payload = body !== null ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);

    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(raw) });
          } catch {
            resolve({ status: res.statusCode, raw });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
};

const extractTokenFromMime = (rawEmail) => {
  const normalized = rawEmail.replace(/=\r?\n/g, '').replace(/=3D/g, '=');
  const match = normalized.match(/\/admin\/verify-email\?token=([a-f0-9]{64})/i);
  return match ? match[1] : null;
};

async function runTests() {
  let smtpServer = null;
  let httpServer = null;
  let adminUser = null;
  let originalAdminEmail = null;
  let tempCustomer = null;

  try {
    console.log('====================================================');
    console.log('🔐 SECURE ADMIN EMAIL CHANGE — VERIFICATION SUITE');
    console.log('====================================================');

    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/morya_security';
    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB:', mongoUri);

    // Start local SMTP capture server and configure env for test run
    const smtp = await startLocalSmtpServer();
    smtpServer = smtp.server;
    process.env.SMTP_HOST = '127.0.0.1';
    process.env.SMTP_PORT = String(smtp.port);
    process.env.SMTP_SECURE = 'false';
    process.env.SMTP_USER = 'noreply@moryasecurity.in';
    process.env.SMTP_PASS = 'smtp_test_password';
    process.env.EMAIL_FROM = 'Morya Security Services <noreply@moryasecurity.in>';
    delete process.env.SMTP_FROM;
    process.env.CLIENT_URL = 'http://localhost:5173';
    process.env.ADMIN_EMAIL_CHANGE_TOKEN_TTL_MINUTES = '15';
    console.log(`✓ Local test SMTP server listening on 127.0.0.1:${smtp.port}`);

    // Start test Express app using exact production routers
    const app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    app.use('/api/admin/email-change', adminEmailRoutes);
    app.use('/api/admin', adminRoutes);
    app.use('/api/notifications', notificationRoutes);

    await new Promise((resolve) => {
      httpServer = app.listen(0, '127.0.0.1', resolve);
    });
    const baseUrl = `http://127.0.0.1:${httpServer.address().port}`;
    console.log(`✓ Express API mounted cleanly on ${baseUrl}`);

    // Locate the single authorized ADMIN
    adminUser = await User.findOne({ role: 'ADMIN' });
    assert(adminUser, 'Authorized ADMIN account must exist in MongoDB (run seed.js first).');
    originalAdminEmail = adminUser.email;
    const adminPassword = process.env.ADMIN_PASSWORD || 'MoryaAdmin@2026';

    // Create a temporary non-admin USER account to test RBAC & duplicate email collision
    const existingDupEmail = `existing_customer_${Date.now()}@example.com`;
    tempCustomer = await User.create({
      name: 'Test Customer Guard Check',
      email: existingDupEmail,
      mobile: `91${Math.floor(10000000 + Math.random() * 89999999)}`,
      password: 'CustomerPass@123',
      role: 'USER'
    });

    // Authenticate Customer + Admin
    const custLogin = await requestJson(baseUrl, 'POST', '/api/auth/login', {
      identifier: existingDupEmail,
      password: 'CustomerPass@123'
    });
    assert.strictEqual(custLogin.status, 200);
    const customerToken = custLogin.data.token;

    const adminLogin = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: originalAdminEmail,
      password: adminPassword
    });
    assert.strictEqual(adminLogin.status, 200, 'Initial Admin login must succeed');
    const adminToken = adminLogin.data.token;
    console.log(`✓ Authenticated Admin (${originalAdminEmail}) and non-admin USER for RBAC tests`);

    // CASE 1: Unauthenticated request
    const unauthRes = await requestJson(baseUrl, 'POST', '/api/admin/email-change/request', {
      newEmail: 'unauth-target@example.com',
      confirmNewEmail: 'unauth-target@example.com',
      currentPassword: adminPassword
    });
    assert.strictEqual(unauthRes.status, 401);
    console.log('✓ Case 1a passed: Unauthenticated request rejected with 401');

    // CASE 1b: Non-admin (USER role) attempting email change OR admin dashboard access
    const nonAdminRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: 'hijack@example.com',
        confirmNewEmail: 'hijack@example.com',
        currentPassword: 'CustomerPass@123'
      },
      customerToken
    );
    assert.strictEqual(nonAdminRes.status, 403);

    const nonAdminDashRes = await requestJson(baseUrl, 'GET', '/api/admin/dashboard', null, customerToken);
    assert.strictEqual(nonAdminDashRes.status, 403);

    // Public registration must always enforce role: 'USER' even if 'ADMIN' is requested
    const pubRegEmail = `pubreg_${Date.now()}@example.com`;
    const pubRegRes = await requestJson(baseUrl, 'POST', '/api/auth/register', {
      name: 'Public Reg Check',
      mobile: `92${Math.floor(10000000 + Math.random() * 89999999)}`,
      email: pubRegEmail,
      password: 'CustomerPass@123',
      confirmPassword: 'CustomerPass@123',
      role: 'ADMIN'
    });
    assert.strictEqual(pubRegRes.status, 201);
    assert.strictEqual(pubRegRes.data.user.role, 'USER');
    await User.deleteOne({ email: pubRegEmail });
    console.log('✓ Case 1b passed: Customer USER role rejected (403) and public ADMIN registration disabled');

    // CASE 1c: Legacy old email must not log in after migration to new target email
    if (originalAdminEmail !== 'admin@moryasecurity.in') {
      const legacyLogin = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
        identifier: 'admin@moryasecurity.in',
        password: adminPassword
      });
      assert.strictEqual(legacyLogin.status, 401, 'Legacy admin@moryasecurity.in login MUST fail after migration');
      console.log('✓ Case 1c passed: Legacy email admin@moryasecurity.in login rejected with 401');
    }

    // CASE 2: Incorrect current password
    const wrongPassRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: `updated_admin_${Date.now()}@example.com`,
        confirmNewEmail: `updated_admin_${Date.now()}@example.com`,
        currentPassword: 'WrongPassword!999'
      },
      adminToken
    );
    assert.strictEqual(wrongPassRes.status, 401);
    assert.strictEqual(wrongPassRes.data.code, 'INVALID_PASSWORD');
    console.log('✓ Case 2 passed: Incorrect current password rejected with 401 INVALID_PASSWORD');

    // CASE 3: Invalid email format & mismatch
    const badEmailRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: 'not-a-valid-email',
        confirmNewEmail: 'not-a-valid-email',
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(badEmailRes.status, 400);
    assert.strictEqual(badEmailRes.data.code, 'INVALID_EMAIL');

    const mismatchRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: 'valid1@example.com',
        confirmNewEmail: 'valid2@example.com',
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(mismatchRes.status, 400);
    assert.strictEqual(mismatchRes.data.code, 'EMAIL_MISMATCH');
    console.log('✓ Case 3 passed: Invalid email address and mismatched confirmation rejected with 400');

    // CASE 4: Duplicate email (registered to customer) & same-as-current email
    const dupRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: existingDupEmail,
        confirmNewEmail: existingDupEmail,
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(dupRes.status, 409);
    assert.strictEqual(dupRes.data.code, 'EMAIL_ALREADY_EXISTS');

    const sameRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: originalAdminEmail,
        confirmNewEmail: originalAdminEmail,
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(sameRes.status, 400);
    assert.strictEqual(sameRes.data.code, 'SAME_AS_CURRENT_EMAIL');
    console.log('✓ Case 4 passed: Duplicate email (409) and current email (400) rejected cleanly');

    // CASE 5a: Missing SMTP credentials must return 503 EMAIL_NOT_CONFIGURED & never leak secrets
    const savedPass = process.env.SMTP_PASS;
    process.env.SMTP_PASS = '';
    const statusMissing = await requestJson(baseUrl, 'GET', '/api/admin/email-change/status', null, adminToken);
    assert.strictEqual(statusMissing.status, 200);
    assert.strictEqual(statusMissing.data.emailConfigured, false);
    assert(statusMissing.data.missingEmailConfigFields.includes('SMTP_PASS'));
    assert.strictEqual(JSON.stringify(statusMissing.data).includes('smtp_test_password'), false);

    const unconfiguredEmail = `unconfigured_${Date.now()}@example.com`;
    const unconfiguredRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: unconfiguredEmail,
        confirmNewEmail: unconfiguredEmail,
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(unconfiguredRes.status, 503);
    assert.strictEqual(unconfiguredRes.data.success, false);
    assert.strictEqual(unconfiguredRes.data.code, 'EMAIL_NOT_CONFIGURED');
    process.env.SMTP_PASS = savedPass;

    // CASE 5b: SMTP authentication failure returns 502 SMTP_AUTH_FAILED & cleans up pending record
    process.env.SMTP_PASS = 'bad_app_password';
    const authFailEmail = `auth_fail_${Date.now()}@example.com`;
    const authFailRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: authFailEmail,
        confirmNewEmail: authFailEmail,
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(authFailRes.status, 502);
    assert.strictEqual(authFailRes.data.success, false);
    assert.strictEqual(authFailRes.data.code, 'SMTP_AUTH_FAILED');
    assert.strictEqual(await AdminEmailChangeRequest.findOne({ newEmail: authFailEmail }), null);
    process.env.SMTP_PASS = savedPass;

    // CASE 5c: Delivery connection failure when SMTP is unreachable must NOT report email sent
    const savedPort = process.env.SMTP_PORT;
    process.env.SMTP_PORT = '1'; // closed port
    const failMailEmail = `failed_delivery_${Date.now()}@example.com`;
    const mailFailRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: failMailEmail,
        confirmNewEmail: failMailEmail,
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(mailFailRes.status, 502);
    assert.strictEqual(mailFailRes.data.success, false);
    assert.strictEqual(mailFailRes.data.code, 'SMTP_CONNECTION_FAILED');
    const orphanedPending = await AdminEmailChangeRequest.findOne({ newEmail: failMailEmail });
    assert.strictEqual(orphanedPending, null, 'Failed delivery must clean up pending record');
    process.env.SMTP_PORT = savedPort;
    console.log('✓ Case 5 passed: Missing SMTP, SMTP auth failure, and connection failure reject cleanly without false success');

    // CASE 6: Incorrect & Expired verification tokens rejected
    const badVerifyRes = await requestJson(baseUrl, 'POST', '/api/admin/email-change/verify', {
      token: 'a'.repeat(64)
    });
    assert.strictEqual(badVerifyRes.status, 400);
    assert.strictEqual(badVerifyRes.data.code, 'INVALID_TOKEN');

    const expiredRawToken = crypto.randomBytes(32).toString('hex');
    const expiredHash = crypto.createHash('sha256').update(expiredRawToken).digest('hex');
    await AdminEmailChangeRequest.create({
      adminId: adminUser._id,
      currentEmail: originalAdminEmail,
      newEmail: `expired_${Date.now()}@example.com`,
      tokenHash: expiredHash,
      status: 'PENDING',
      used: false,
      expiresAt: new Date(Date.now() - 60 * 1000) // already expired
    });
    const expVerifyRes = await requestJson(baseUrl, 'POST', '/api/admin/email-change/verify', {
      token: expiredRawToken
    });
    assert.strictEqual(expVerifyRes.status, 400);
    assert.strictEqual(expVerifyRes.data.code, 'TOKEN_EXPIRED');
    console.log('✓ Case 6 passed: Incorrect and expired verification tokens rejected');

    // CASE 7: Valid email change request -> verify email NOT yet changed -> capture token from real email
    const newAdminEmail = `newadmin_${Date.now()}@example.com`;
    const reqChangeRes = await requestJson(
      baseUrl,
      'POST',
      '/api/admin/email-change/request',
      {
        newEmail: newAdminEmail,
        confirmNewEmail: newAdminEmail,
        currentPassword: adminPassword
      },
      adminToken
    );
    assert.strictEqual(reqChangeRes.status, 200);
    assert.strictEqual(reqChangeRes.data.success, true);
    assert.strictEqual(reqChangeRes.data.token, undefined, 'Raw token must NEVER leak in API response');

    // Verify MongoDB email has NOT changed yet
    const midAdmin = await User.findById(adminUser._id);
    assert.strictEqual(midAdmin.email, originalAdminEmail, 'Email must NOT update prior to verification');

    const statusConfigured = await requestJson(baseUrl, 'GET', '/api/admin/email-change/status', null, adminToken);
    assert.strictEqual(statusConfigured.status, 200);
    assert.strictEqual(statusConfigured.data.emailConfigured, true);
    assert.deepStrictEqual(statusConfigured.data.missingEmailConfigFields, []);

    assert(smtp.capturedEmails.length >= 1, 'Verification email must arrive at SMTP server');
    const sentMime = smtp.capturedEmails[smtp.capturedEmails.length - 1].rawData;
    assert(sentMime.includes('noreply@moryasecurity.in'), 'Email must use configured EMAIL_FROM sender address');
    const verifiedRawToken = extractTokenFromMime(sentMime);
    assert(verifiedRawToken, 'Verification link with 64-hex token must be present in email body');

    // Verify stored token in DB is HASHED (not equal to raw token)
    const dbRecord = await AdminEmailChangeRequest.findOne({ newEmail: newAdminEmail, status: 'PENDING' });
    assert(dbRecord, 'Pending email change record must exist in MongoDB');
    assert.notStrictEqual(dbRecord.tokenHash, verifiedRawToken, 'Token must be stored hashed in MongoDB');
    console.log('✓ Case 7 passed: Email sent, raw token hidden from API & hashed in DB, Admin email unchanged before verification');

    // CASE 8: Verify token -> Admin email updates -> token cannot be reused
    const verifyOkRes = await requestJson(baseUrl, 'POST', '/api/admin/email-change/verify', {
      token: verifiedRawToken
    });
    assert.strictEqual(verifyOkRes.status, 200);
    assert.strictEqual(verifyOkRes.data.success, true);

    const updatedAdmin = await User.findById(adminUser._id);
    assert.strictEqual(updatedAdmin.email, newAdminEmail);
    assert.strictEqual(updatedAdmin.role, 'ADMIN');
    const adminCount = await User.countDocuments({ role: 'ADMIN' });
    assert.strictEqual(adminCount, 1, 'Must still be exactly ONE Admin account');

    // Attempt reuse of already-used verification token
    const reuseRes = await requestJson(baseUrl, 'POST', '/api/admin/email-change/verify', {
      token: verifiedRawToken
    });
    assert.strictEqual(reuseRes.status, 400);
    assert.strictEqual(reuseRes.data.code, 'TOKEN_ALREADY_USED');
    console.log('✓ Case 8 passed: Email verified & updated in-place, single Admin intact, token reuse blocked');

    // CASE 9: New email login works, old email login FAILS, existing JWT & dashboard/notifications still work
    const oldEmailLogin = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: originalAdminEmail,
      password: adminPassword
    });
    assert.strictEqual(oldEmailLogin.status, 401, 'Old Admin email login MUST fail after email change');

    const newEmailLogin = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: newAdminEmail,
      password: adminPassword
    });
    assert.strictEqual(newEmailLogin.status, 200, 'New Admin email login MUST succeed');
    assert.strictEqual(newEmailLogin.data.user.email, newAdminEmail);
    assert.strictEqual(newEmailLogin.data.user.role, 'ADMIN');

    // Record pre-change counts of customer requests & estimates
    const reqCountBefore = await SecurityRequest.countDocuments();
    const estCountBefore = await ServiceEstimate.countDocuments();

    // Verify existing JWT still authenticates admin endpoints and unrelated data stays untouched
    const dashRes = await requestJson(baseUrl, 'GET', '/api/admin/dashboard', null, adminToken);
    assert.strictEqual(dashRes.status, 200);
    assert.strictEqual(dashRes.data.success, true);

    const notifRes = await requestJson(baseUrl, 'GET', '/api/notifications', null, adminToken);
    assert.strictEqual(notifRes.status, 200);

    const reqCountAfter = await SecurityRequest.countDocuments();
    const estCountAfter = await ServiceEstimate.countDocuments();
    assert.strictEqual(reqCountAfter, reqCountBefore);
    assert.strictEqual(estCountAfter, estCountBefore);
    console.log('✓ Case 9 passed: New email login succeeds, old email login fails, existing JWT/dashboard/notifications & requests/estimates intact');

    console.log('====================================================');
    console.log('🎉 ALL 9 ADMIN EMAIL CHANGE SECURITY TESTS PASSED!');
    console.log('====================================================');
  } finally {
    // Cleanup test state & restore original seeded Admin email safely
    try {
      if (adminUser && originalAdminEmail) {
        await User.findByIdAndUpdate(adminUser._id, { email: originalAdminEmail });
        await AdminEmailChangeRequest.deleteMany({ adminId: adminUser._id });
        await Notification.deleteMany({ type: 'ADMIN_EMAIL_CHANGED' });
      }
      if (tempCustomer) {
        await User.findByIdAndDelete(tempCustomer._id);
      }
    } catch (cleanupErr) {
      console.error('Cleanup warning:', cleanupErr.message);
    }

    if (httpServer) httpServer.close();
    if (smtpServer) smtpServer.close();
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}

runTests().catch((err) => {
  console.error('❌ Test failure:', err);
  process.exit(1);
});
