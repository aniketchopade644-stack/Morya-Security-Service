require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const assert = require('assert');
const http = require('http');
const express = require('express');
const mongoose = require('mongoose');

const User = require('../models/User');
require('../models/Service');
const authRoutes = require('../routes/authRoutes');
const adminRoutes = require('../routes/adminRoutes');
const { ensureDesignatedAdmin } = require('../utils/ensureDesignatedAdmin');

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
        res.on('data', (chunk) => (raw += chunk));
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

async function runVerification() {
  let httpServer = null;
  const createdUserIds = [];
  let originalAdminState = null;

  try {
    console.log('====================================================');
    console.log('🛡️  ADMIN LOGIN & ROLE PROMOTION VERIFICATION SUITE');
    console.log('====================================================');

    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/morya_security';
    await mongoose.connect(mongoUri);
    console.log('✓ Connected to MongoDB');

    const currentAdmin = await User.findOne({ role: 'ADMIN' });
    assert(currentAdmin, 'An ADMIN record must exist before running test suite.');
    originalAdminState = {
      _id: currentAdmin._id,
      email: currentAdmin.email,
      role: currentAdmin.role,
      passwordHash: currentAdmin.password
    };

    const app = express();
    app.use(express.json());
    app.use('/api/auth', authRoutes);
    app.use('/api/admin', adminRoutes);

    await new Promise((resolve) => {
      httpServer = app.listen(0, '127.0.0.1', resolve);
    });
    const baseUrl = `http://127.0.0.1:${httpServer.address().port}`;

    // 1. Simulate the production Render Atlas scenario:
    // Designated ADMIN_EMAIL exists in MongoDB with role: 'USER' and its own password
    const savedEnvAdminEmail = process.env.ADMIN_EMAIL;
    const simulatedEmail = `promo_admin_${Date.now()}@example.com`;
    const simulatedPass = 'DesignatedUserPass@2026';

    const promoUser = await User.create({
      name: 'Promoted Admin Check',
      email: simulatedEmail,
      mobile: `93${Math.floor(10000000 + Math.random() * 89999999)}`,
      password: simulatedPass,
      role: 'USER'
    });
    createdUserIds.push(promoUser._id);
    const originalPromoHash = promoUser.password;

    // Also create an unrelated regular user that must NEVER be promoted
    const regularEmail = `regular_user_${Date.now()}@example.com`;
    const regularPass = 'RegularUser@2026';
    const regularUser = await User.create({
      name: 'Regular Customer',
      email: regularEmail,
      mobile: `94${Math.floor(10000000 + Math.random() * 89999999)}`,
      password: regularPass,
      role: 'USER'
    });
    createdUserIds.push(regularUser._id);

    // Before promotion: designated account works on User Login, fails Admin Login with 403
    const preUserLogin = await requestJson(baseUrl, 'POST', '/api/auth/login', {
      identifier: simulatedEmail,
      password: simulatedPass
    });
    assert.strictEqual(preUserLogin.status, 200);
    assert.strictEqual(preUserLogin.data.user.role, 'USER');

    const preAdminLogin = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: simulatedEmail,
      password: simulatedPass
    });
    assert.strictEqual(preAdminLogin.status, 403);
    console.log('✓ Test 1a passed: Before promotion, USER account cannot log in as Admin (403)');

    // Run restricted env-verified promotion (safe to run multiple times)
    process.env.ADMIN_EMAIL = simulatedEmail;
    const firstRun = await ensureDesignatedAdmin();
    assert.strictEqual(firstRun.status, 'PROMOTED_DESIGNATED_ADMIN');
    const secondRun = await ensureDesignatedAdmin();
    assert.strictEqual(secondRun.status, 'ALREADY_CONFIGURED');

    // Verify password hash was NOT overwritten and strictly 1 ADMIN exists
    const promotedDoc = await User.findById(promoUser._id);
    assert.strictEqual(promotedDoc.role, 'ADMIN');
    assert.strictEqual(promotedDoc.password, originalPromoHash, 'Password hash must be preserved');
    assert.strictEqual(await User.countDocuments({ role: 'ADMIN' }), 1, 'Strictly 1 ADMIN allowed');

    const untouchedRegular = await User.findById(regularUser._id);
    assert.strictEqual(untouchedRegular.role, 'USER', 'Arbitrary USER must stay USER');
    console.log('✓ Test 1b passed: Idempotent promotion upgraded exact ADMIN_EMAIL without modifying password');

    // 2. Test Admin login works with designated account and accesses dashboard
    const adminLoginOk = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: simulatedEmail,
      password: simulatedPass
    });
    assert.strictEqual(adminLoginOk.status, 200);
    assert.strictEqual(adminLoginOk.data.user.role, 'ADMIN');
    const adminToken = adminLoginOk.data.token;

    const dashOk = await requestJson(baseUrl, 'GET', '/api/admin/dashboard', null, adminToken);
    assert.strictEqual(dashOk.status, 200);
    assert.strictEqual(dashOk.data.success, true);
    console.log('✓ Test 2 passed: Designated Admin logs in and accesses Admin dashboard (200)');

    // 3. Test invalid Admin password rejected without bypassing bcrypt
    const badAdminPass = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: simulatedEmail,
      password: 'WrongAdminPassword!123'
    });
    assert.strictEqual(badAdminPass.status, 401);
    console.log('✓ Test 3 passed: Invalid Admin password rejected cleanly (401)');

    // 4. Test regular User Login works AND cannot access Admin login or Admin APIs
    const regLoginOk = await requestJson(baseUrl, 'POST', '/api/auth/login', {
      identifier: regularEmail,
      password: regularPass
    });
    assert.strictEqual(regLoginOk.status, 200);
    assert.strictEqual(regLoginOk.data.user.role, 'USER');
    const regToken = regLoginOk.data.token;

    const regAdminLoginDenied = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: regularEmail,
      password: regularPass
    });
    assert.strictEqual(regAdminLoginDenied.status, 403);

    const regDashDenied = await requestJson(baseUrl, 'GET', '/api/admin/dashboard', null, regToken);
    assert.strictEqual(regDashDenied.status, 403);
    console.log('✓ Test 4 passed: Regular USER login works (200) and cannot access Admin routes (403)');

    // 5. Test public registration strictly forces role: 'USER'
    const pubEmail = `pub_register_${Date.now()}@example.com`;
    const pubReg = await requestJson(baseUrl, 'POST', '/api/auth/register', {
      name: 'Public Registrant',
      mobile: `95${Math.floor(10000000 + Math.random() * 89999999)}`,
      email: pubEmail,
      password: 'PublicUser@2026',
      confirmPassword: 'PublicUser@2026',
      role: 'ADMIN'
    });
    assert.strictEqual(pubReg.status, 201);
    assert.strictEqual(pubReg.data.user.role, 'USER');
    createdUserIds.push(pubReg.data.user.id);
    console.log('✓ Test 5 passed: Public registration strictly enforces role: USER');

    // Restore original env and DB Admin before verifying existing configured Admin account too
    process.env.ADMIN_EMAIL = savedEnvAdminEmail;
    await User.updateOne({ _id: originalAdminState._id }, { $set: { role: 'ADMIN' } });
    await User.updateMany(
      { role: 'ADMIN', _id: { $ne: originalAdminState._id } },
      { $set: { role: 'USER' } }
    );

    const verifyRestored = await ensureDesignatedAdmin();
    assert.strictEqual(verifyRestored.status, 'ALREADY_CONFIGURED');

    // 6. Verify actual configured Admin login (`process.env.ADMIN_EMAIL`) works end-to-end
    const actualAdminPass = process.env.ADMIN_PASSWORD || 'MoryaAdmin@2026';
    const actualAdminLogin = await requestJson(baseUrl, 'POST', '/api/auth/admin-login', {
      identifier: originalAdminState.email,
      password: actualAdminPass
    });
    assert.strictEqual(actualAdminLogin.status, 200);
    assert.strictEqual(actualAdminLogin.data.user.email, originalAdminState.email);
    assert.strictEqual(actualAdminLogin.data.user.role, 'ADMIN');
    console.log(`✓ Test 6 passed: Live Admin account (${originalAdminState.email}) authenticates cleanly`);

    console.log('====================================================');
    console.log('🎉 ALL ADMIN LOGIN AUTHENTICATION TESTS PASSED!');
    console.log('====================================================');
  } finally {
    try {
      if (originalAdminState) {
        await User.updateOne(
          { _id: originalAdminState._id },
          { $set: { email: originalAdminState.email, role: 'ADMIN' } }
        );
      }
      if (createdUserIds.length > 0) {
        await User.deleteMany({ _id: { $in: createdUserIds } });
      }
    } catch (cleanupErr) {
      console.error('Cleanup warning:', cleanupErr.message);
    }

    if (httpServer) httpServer.close();
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}

runVerification().catch((err) => {
  console.error('❌ Verification failure:', err);
  process.exit(1);
});
