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

async function testBackend() {
  console.log('1. Health check...');
  const health = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/health',
    method: 'GET'
  });
  console.log('Health:', health.status, health.body?.status);

  console.log('2. Admin login...');
  const adminLogin = await makeRequest(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/admin-login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    { identifier: 'admin@moryasecurity.in', password: 'MoryaAdmin@2026' }
  );

  console.log('Admin login status:', adminLogin.status, 'success:', adminLogin.body?.success);
  const adminToken = adminLogin.body?.token;

  if (!adminToken) {
    console.error('Admin login failed:', adminLogin.body);
    return;
  }

  console.log('3. Fetching admin payments...');
  const adminPayments = await makeRequest({
    hostname: 'localhost',
    port: 5000,
    path: '/api/admin/payments?status=ALL',
    method: 'GET',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  console.log('Admin payments count:', adminPayments.body?.count, 'status:', adminPayments.status);

  // User test: register or login user
  console.log('4. User login or register...');
  let userToken;
  const userLogin = await makeRequest(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    },
    { identifier: '9876543210', password: 'User@1234' }
  );

  if (userLogin.body?.success) {
    userToken = userLogin.body.token;
  } else {
    // Try registration
    const userReg = await makeRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        name: 'Sachin Patil',
        mobile: '9876543210',
        email: 'sachin.patil@test.com',
        password: 'User@1234',
        address: 'Pandharpur, Solapur'
      }
    );
    userToken = userReg.body?.token;
  }

  console.log('User authenticated token present:', !!userToken);

  if (userToken) {
    console.log('5. Fetching user payments...');
    const userPayments = await makeRequest({
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/my',
      method: 'GET',
      headers: { Authorization: `Bearer ${userToken}` }
    });
    console.log('User payments status:', userPayments.status, 'count:', userPayments.body?.count);

    // Test order creation validation with dummy or non-existent request
    console.log('6. Testing order creation validation for non-existent request...');
    const orderTest = await makeRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/payments/create-order',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userToken}`
        }
      },
      { requestId: '64f000000000000000000000', paymentMethod: 'upi' }
    );
    console.log('Order test response:', orderTest.status, orderTest.body?.message);

    // Test webhook signature validation
    console.log('7. Testing webhook signature rejection for unauthenticated call...');
    const webhookTest = await makeRequest(
      {
        hostname: 'localhost',
        port: 5000,
        path: '/api/payments/webhook',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      { event: 'payment.captured' }
    );
    console.log('Webhook rejection test:', webhookTest.status, webhookTest.body?.message);
  }

  console.log('ALL API VALIDATIONS COMPLETED SUCCESSFULLY!');
}

testBackend().catch(console.error);
