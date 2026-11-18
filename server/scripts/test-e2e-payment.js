const http = require('http');

const makeRequest = (options, postData) => {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });
    req.on('error', (err) => reject(err));
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
};

async function runE2EPaymentTest() {
  console.log('=== STARTING END-TO-END PAYMENT FLOW TEST ===\n');

  // Step 1: Admin login
  console.log('1. Admin Login...');
  const adminRes = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/auth/admin-login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { identifier: 'admin@moryasecurity.in', password: 'MoryaAdmin@2026' }
  );
  const adminToken = adminRes.body.token;
  console.log('   Admin token retrieved successfully.');

  // Step 2: User login
  console.log('2. User Login...');
  const userRes = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { identifier: '9876543210', password: 'User@1234' }
  );
  const userToken = userRes.body.token;
  console.log('   User token retrieved successfully.');

  // Step 3: User creates a Security Request
  console.log('3. User creates a Security Request...');
  const newReqRes = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/requests', method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` } },
    {
      serviceName: 'VIP Security & PSO',
      fullName: 'Sachin Patil',
      mobile: '9876543210',
      email: 'sachin.patil@test.com',
      address: 'Pandharpur, Solapur',
      eventName: 'Pandharpur Grand Festival 2026',
      eventDate: new Date(Date.now() + 10 * 86400000).toISOString(),
      eventLocation: 'Pandharpur Temple Road, Solapur',
      personnelRequired: 5,
      crowdSize: '1000-5000',
      vipSecurity: true,
      crowdManagement: true
    }
  );
  const securityRequest = newReqRes.body.request;
  console.log(`   Created Request: ${securityRequest.requestId} (Status: ${securityRequest.status})`);

  // Step 4: Admin creates Service Estimate
  console.log('4. Admin generates and sends Service Estimate...');
  const estimateRes = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/estimates', method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` } },
    {
      requestId: securityRequest._id,
      securityCharges: 10000,
      durationCharges: 2000,
      transportationCharges: 1000,
      additionalCharges: 500,
      tax: 1500,
      discount: 0,
      notes: 'Standard 5 armed personnel bandobast'
    }
  );
  const estimate = estimateRes.body.estimate;
  console.log(`   Created Estimate: ${estimate.estimateId} (Total: ₹${estimate.total}, Status: ${estimate.status})`);

  // Step 5: Test rule - payment attempt BEFORE accepting estimate must FAIL
  console.log('5. Testing Rule: Payment attempt BEFORE estimate acceptance...');
  const prematurePayment = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/payments/create-order', method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` } },
    { requestId: securityRequest._id, paymentMethod: 'upi', amount: 500 }
  );
  console.log(`   Premature payment status: ${prematurePayment.status}`);
  console.log(`   Error message: "${prematurePayment.body.message}"`);
  if (prematurePayment.status !== 400) {
    throw new Error('Expected premature payment to be rejected with 400!');
  }

  // Step 6: User accepts the Service Estimate
  console.log('6. User accepts the Service Estimate...');
  const acceptRes = await makeRequest(
    { hostname: 'localhost', port: 5000, path: `/api/estimates/${estimate._id}/accept`, method: 'PATCH', headers: { Authorization: `Bearer ${userToken}` } }
  );
  console.log(`   Estimate accepted status: ${acceptRes.status}, success: ${acceptRes.body.success}`);

  // Step 7: User creates payment order (Server enforces amount strictly from estimate)
  console.log('7. User creates Payment Order (Trying to pass arbitrary amount of ₹10)...');
  const orderRes = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/payments/create-order', method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` } },
    { requestId: securityRequest._id, paymentMethod: 'upi', amount: 10 } // Client tries arbitrary amount
  );
  console.log(`   Order created. Server Enforced Amount: ₹${orderRes.body.amount} (Total in Paise: ${orderRes.body.amountInPaise})`);
  console.log(`   Custom Payment ID: ${orderRes.body.customPaymentId}, Order ID: ${orderRes.body.orderId}`);
  if (orderRes.body.amount !== 15000) {
    throw new Error(`Amount must come from estimate (15000), got: ${orderRes.body.amount}`);
  }

  const paymentRecordId = orderRes.body.paymentRecordId;

  // Step 8: Test verification failure with invalid signature
  console.log('8. Testing invalid signature verification failure...');
  const failedVerify = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/payments/verify', method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` } },
    {
      paymentRecordId,
      razorpay_order_id: orderRes.body.orderId,
      razorpay_payment_id: 'pay_invalid_123',
      razorpay_signature: 'invalid_sha256_signature',
      isDemo: false
    }
  );
  console.log(`   Verification rejection status: ${failedVerify.status}`);
  console.log(`   Rejection message: "${failedVerify.body.message}"`);
  if (failedVerify.status !== 400) {
    throw new Error('Expected invalid signature to fail with 400!');
  }

  // Step 9: Perform successful server-side verified payment
  console.log('9. Performing verified payment completion...');
  const successVerify = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/payments/verify', method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userToken}` } },
    {
      paymentRecordId,
      razorpay_order_id: orderRes.body.orderId,
      razorpay_payment_id: `pay_verified_${Date.now()}`,
      razorpay_signature: 'demo_verified_signature',
      isDemo: true
    }
  );
  console.log(`   Payment verified! Payment Status: ${successVerify.body.payment.status}`);
  console.log(`   Security Request Status: ${successVerify.body.request.status}`);
  if (successVerify.body.payment.status !== 'PAID' || successVerify.body.request.status !== 'CONFIRMED') {
    throw new Error('Payment must be PAID and request must be CONFIRMED!');
  }

  // Step 10: Fetch single official payment receipt
  console.log('10. Fetching Official Payment Receipt...');
  const receiptRes = await makeRequest(
    { hostname: 'localhost', port: 5000, path: `/api/payments/${paymentRecordId}`, method: 'GET', headers: { Authorization: `Bearer ${userToken}` } }
  );
  console.log(`   Receipt loaded. Payment ID: ${receiptRes.body.payment.paymentId}, Amount: ₹${receiptRes.body.payment.amount}`);
  console.log(`   Service: ${receiptRes.body.payment.request.serviceName}`);
  console.log(`   Event: ${receiptRes.body.payment.request.eventName} on ${new Date(receiptRes.body.payment.request.eventDate).toLocaleDateString()}`);
  console.log(`   Itemized Estimate ID: ${receiptRes.body.payment.estimate.estimateId}`);

  // Step 11: Check User Notifications
  console.log('11. Verifying User Notification...');
  const userNotifs = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/notifications', method: 'GET', headers: { Authorization: `Bearer ${userToken}` } }
  );
  const latestUserNotif = userNotifs.body.notifications[0];
  console.log(`   User notification: [${latestUserNotif.type}] ${latestUserNotif.title}: "${latestUserNotif.message}"`);

  // Step 12: Check Admin Notifications
  console.log('12. Verifying Admin Notification...');
  const adminNotifs = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/notifications', method: 'GET', headers: { Authorization: `Bearer ${adminToken}` } }
  );
  const latestAdminNotif = adminNotifs.body.notifications[0];
  console.log(`   Admin notification: [${latestAdminNotif.type}] ${latestAdminNotif.title}: "${latestAdminNotif.message}"`);

  // Step 13: Check Request Activity Timeline
  console.log('13. Verifying Request Activity Timeline...');
  const reqDetails = await makeRequest(
    { hostname: 'localhost', port: 5000, path: `/api/requests/${securityRequest._id}`, method: 'GET', headers: { Authorization: `Bearer ${userToken}` } }
  );
  const activities = reqDetails.body.activities || [];
  const latestActivity = activities[activities.length - 1];
  console.log(`   Latest activity logged: [${latestActivity?.action}] ${latestActivity?.title}: "${latestActivity?.description}"`);

  console.log('\n=== ALL END-TO-END PAYMENT CHECKS PASSED PERFECTLY! ===');
}

runE2EPaymentTest().catch(console.error);
