const fs = require('fs');
const path = require('path');
const http = require('http');

// Helper to make HTTP requests
function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(typeof data === 'string' ? data : JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log('=================================================================');
  console.log('🧪 Starting PhonePe QR Payment Integration Test Suite');
  console.log('=================================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`✅ [PASS] ${message}`);
      passedTests++;
    } else {
      console.error(`❌ [FAIL] ${message}`);
      throw new Error(`Test assertion failed: ${message}`);
    }
  }

  // 1. Check QR Image file exists at public/images/phonepe-qr.png
  console.log('--- TEST 1: PhonePe QR Image Location ---');
  const qrImagePath = path.join(__dirname, '../../client/public/images/phonepe-qr.png');
  const qrExists = fs.existsSync(qrImagePath);
  assert(qrExists, `QR Image exists at client/public/images/phonepe-qr.png`);

  // 2. Authentication setup
  console.log('\n--- SETUP: Authenticating Test Users & Admin ---');
  // Admin Login
  const adminLogin = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/admin-login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    { identifier: 'admin@moryasecurity.in', password: 'MoryaAdmin@2026' }
  );
  assert(adminLogin.status === 200 && adminLogin.body.token, 'Admin authenticated successfully');
  const adminToken = adminLogin.body.token;

  // Create User 1
  const rand = Date.now();
  const user1Email = `phonepe_user_${rand}@test.com`;
  const user1Mobile = `98${String(rand).slice(-8)}`;
  const register1 = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      name: 'PhonePe Test User 1',
      email: user1Email,
      mobile: user1Mobile,
      password: 'User@123456',
      address: 'Pandharpur, Solapur'
    }
  );
  assert(register1.status === 201 && register1.body.token, 'User 1 registered and received JWT token');
  const user1Token = register1.body.token;
  const user1Id = register1.body.user._id;

  // Create User 2 (for unauthorized access testing)
  const user2Email = `phonepe_user2_${rand}@test.com`;
  const user2Mobile = `97${String(rand).slice(-8)}`;
  const register2 = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/register',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    {
      name: 'PhonePe Test User 2',
      email: user2Email,
      mobile: user2Mobile,
      password: 'User@123456',
      address: 'Solapur City'
    }
  );
  assert(register2.status === 201 && register2.body.token, 'User 2 registered for authorization testing');
  const user2Token = register2.body.token;

  // 3. User 1 creates a Security Service Request
  console.log('\n--- SETUP: Creating Service Request & Estimate ---');
  const createReq = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/requests',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`
      }
    },
    {
      serviceName: 'VIP Security & Escort',
      fullName: 'PhonePe Test User 1',
      mobile: user1Mobile,
      email: user1Email,
      address: 'Pandharpur',
      eventName: 'Grand Religious Festival Security',
      eventDate: new Date(Date.now() + 86400000 * 5).toISOString(),
      eventLocation: 'Pandharpur Temple Premises',
      crowdSize: '5,000+',
      personnelRequired: 10
    }
  );
  assert(createReq.status === 201 && createReq.body.request, 'User 1 created security service request');
  const requestId = createReq.body.request._id;

  // 4. Test: Cannot pay when request is in PENDING status (before estimate approval)
  console.log('\n--- TEST 2: Rejection of Premature Payment Attempt ---');
  const prematurePayment = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/initiate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`
      }
    },
    { requestId }
  );
  assert(
    prematurePayment.status === 400,
    `Premature payment rejected with status 400 (Message: "${prematurePayment.body.message}")`
  );

  // 5. Admin approves and generates Estimate for Request
  // Move request through workflow: PENDING -> UNDER_REVIEW -> APPROVED
  await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/admin/requests/${requestId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      }
    },
    { status: 'UNDER_REVIEW' }
  );
  await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/admin/requests/${requestId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      }
    },
    { status: 'APPROVED' }
  );

  // Admin creates and sends Estimate (Total = ₹24,500)
  const estimateRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/estimates',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      }
    },
    {
      requestId,
      securityCharges: 18000,
      durationCharges: 2500,
      transportationCharges: 1500,
      additionalCharges: 1000,
      tax: 2500,
      discount: 1000,
      notes: 'Official festival security bandobast quotation'
    }
  );
  assert(estimateRes.status === 201 && estimateRes.body.estimate, 'Admin generated service estimate of ₹24,500');
  const estimateId = estimateRes.body.estimate._id;
  const expectedTotal = estimateRes.body.estimate.total; // 24500

  // 6. Test: Cannot pay while estimate is still 'SENT' (not yet ACCEPTED)
  console.log('\n--- TEST 3: Payment Rejection for Unaccepted Estimate ---');
  const unacceptedPay = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/initiate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`
      }
    },
    { requestId }
  );
  assert(
    unacceptedPay.status === 400,
    `Unaccepted estimate payment attempt rejected with status 400 (Message: "${unacceptedPay.body.message}")`
  );

  // 7. User 1 accepts the estimate
  console.log('\n--- SETUP: User 1 Accepts Estimate ---');
  const acceptRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/estimates/${estimateId}/accept`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`
      }
    },
    {}
  );
  assert(acceptRes.status === 200, 'User 1 accepted service estimate');

  // 8. Test: User 2 (unauthorized) tries to initiate payment for User 1's request
  console.log('\n--- TEST 4: Unauthorized User Rejection (RBAC) ---');
  const unauthorizedPay = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/initiate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user2Token}`
      }
    },
    { requestId }
  );
  assert(
    unauthorizedPay.status === 403,
    `Unauthorized user payment attempt rejected with status 403 (Message: "${unauthorizedPay.body.message}")`
  );

  // 9. Test: Valid user initiates payment -> Amount strictly derived from DB estimate
  console.log('\n--- TEST 5: Payment Initiation & Database Amount Derivation ---');
  const initPayment = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/initiate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`
      }
    },
    {
      requestId,
      amount: 100 // Malicious client tries to send arbitrary ₹100
    }
  );
  assert(initPayment.status === 200 && initPayment.body.success, 'Payment initiated successfully');
  assert(
    initPayment.body.amount === expectedTotal,
    `Amount strictly equals DB estimate total ₹${expectedTotal} (Client arbitrary ₹100 ignored)`
  );
  assert(initPayment.body.status === 'PENDING', `Payment status is initialized to PENDING`);
  assert(initPayment.body.qrImageUrl === '/images/phonepe-qr.png', `QR image URL matches /images/phonepe-qr.png`);
  assert(initPayment.body.recipient.name === 'Morya Security Services', `Recipient name verified as Morya Security Services`);
  const paymentRecordId = initPayment.body.paymentRecordId;
  const paymentId = initPayment.body.paymentId;

  // 10. Test: User clicks "I Have Paid" (confirm-intent)
  // CRITICAL RULE: Payment MUST REMAIN PENDING, NOT PAID. Request MUST REMAIN PAYMENT_PENDING, NOT CONFIRMED.
  console.log('\n--- TEST 6: User "I Have Paid" Submission & Critical PENDING Invariant ---');
  const testUtr = '428719827361';
  const confirmIntent = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/confirm-intent',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`
      }
    },
    {
      paymentRecordId,
      userSubmittedReference: testUtr,
      notes: 'Paid via PhonePe UPI app on phone'
    }
  );
  assert(confirmIntent.status === 200 && confirmIntent.body.success, 'Confirm-intent recorded successfully');
  assert(
    confirmIntent.body.payment.status === 'PENDING',
    `CRITICAL: Payment status REMAINS PENDING after clicking "I Have Paid"`
  );
  assert(
    confirmIntent.body.isVerified === false,
    `CRITICAL: isVerified flag is false (not verified)`
  );
  assert(
    confirmIntent.body.payment.userSubmittedReference === testUtr,
    `Submitted UTR reference recorded accurately: ${testUtr}`
  );

  // Verify Request in Database is NOT CONFIRMED
  const checkReqStatus = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/requests/${requestId}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${user1Token}`
      }
    }
  );
  assert(
    checkReqStatus.body.request.status === 'PAYMENT_PENDING',
    `CRITICAL: Service request status REMAINS PAYMENT_PENDING (NOT CONFIRMED)`
  );

  // 11. Test: User 2 cannot confirm intent for User 1's payment
  console.log('\n--- TEST 7: Cross-User Confirmation Tamper Rejection ---');
  const tamperIntent = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/confirm-intent',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user2Token}`
      }
    },
    {
      paymentRecordId,
      userSubmittedReference: '999999999999'
    }
  );
  assert(
    tamperIntent.status === 403,
    `Cross-user confirmation rejected with status 403 (Message: "${tamperIntent.body.message}")`
  );

  // 12. Test: Authoritative Admin Verification marks payment PAID and request CONFIRMED
  console.log('\n--- TEST 8: Authoritative Admin Verification Flow ---');
  const verifyPaymentRes = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/admin/payments/${paymentRecordId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      }
    },
    {
      status: 'PAID',
      gatewayPaymentReference: `BANK-UTR-${testUtr}`,
      notes: 'Verified against HDFC Bank / PhonePe merchant statement credit'
    }
  );
  console.log('verifyPaymentRes response:', verifyPaymentRes.status, verifyPaymentRes.body);
  assert(verifyPaymentRes.status === 200 && verifyPaymentRes.body.success, 'Admin verification call succeeded');
  assert(
    verifyPaymentRes.body.payment.status === 'PAID',
    `Payment status is now authoritatively PAID`
  );
  assert(
    verifyPaymentRes.body.payment.paidAt,
    `Payment paidAt timestamp set accurately`
  );

  // Verify Request is now CONFIRMED
  const checkConfirmedReq = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/requests/${requestId}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${user1Token}`
      }
    }
  );
  assert(
    checkConfirmedReq.body.request.status === 'CONFIRMED',
    `Service request status is now officially CONFIRMED`
  );

  // 13. Test: Duplicate verification idempotency
  console.log('\n--- TEST 9: Duplicate Verification Idempotency ---');
  const duplicateVerify = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: `/api/admin/payments/${paymentRecordId}/status`,
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      }
    },
    {
      status: 'PAID'
    }
  );
  assert(
    duplicateVerify.status === 200,
    `Duplicate payment verification handled idempotently without error`
  );

  // 14. Test: User cannot re-initiate payment for an already PAID request
  console.log('\n--- TEST 10: Prevention of Duplicate Payment on Paid Request ---');
  const reinitiatePaid = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/initiate',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`
      }
    },
    { requestId }
  );
  assert(
    reinitiatePaid.status === 400,
    `Re-initiating payment for already PAID booking rejected (Status: 400, Message: "${reinitiatePaid.body.message}")`
  );

  // 15. Test: User 1 Payment History only shows User 1's payments
  console.log('\n--- TEST 11: Payment History RBAC Isolation ---');
  const user1History = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/my',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${user1Token}`
      }
    }
  );
  assert(user1History.status === 200, 'User 1 fetched payment history');
  assert(
    user1History.body.payments.length >= 1,
    `User 1 sees their payment (${user1History.body.payments[0].paymentId})`
  );

  const user2History = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/my',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${user2Token}`
      }
    }
  );
  assert(user2History.status === 200, 'User 2 fetched payment history');
  assert(
    user2History.body.payments.length === 0,
    `User 2 cannot see User 1's payment records (Count: 0)`
  );

  // 16. Test: PhonePe webhook without credentials returns 501 / informative documentation
  console.log('\n--- TEST 12: PhonePe Automatic Webhook Integration Validation ---');
  const fakeWebhook = await request(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/phonepe-webhook',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    },
    { response: 'dummy' }
  );
  assert(
    fakeWebhook.status === 501,
    `Unconfigured merchant webhook returns 501 with requirement documentation: "${fakeWebhook.body.message}"`
  );

  console.log('\n=================================================================');
  console.log(`🎉 ALL TESTS PASSED: ${passedTests} / ${totalTests} assertions verified!`);
  console.log('=================================================================');
}

runTests().catch((err) => {
  console.error('\n💥 Test run failed with error:', err);
  process.exit(1);
});
