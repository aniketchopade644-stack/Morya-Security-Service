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

async function testForgotPassword() {
  console.log('Testing Forgot Password endpoint...');

  // 1. Non-existent user
  const nonExistent = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/auth/forgot-password', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { identifier: '0000000000', newPassword: 'NewPassword@123' }
  );
  console.log('Non-existent user test:', nonExistent.status, nonExistent.body?.message);

  // 2. Short password test (< 6 chars)
  const shortPass = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/auth/forgot-password', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { identifier: '9876543210', newPassword: '123' }
  );
  console.log('Short password test:', shortPass.status, shortPass.body?.message);

  // 3. Valid password reset
  const resetSuccess = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/auth/forgot-password', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { identifier: '9876543210', newPassword: 'UpdatedSecret@2026' }
  );
  console.log('Password reset test:', resetSuccess.status, resetSuccess.body?.message);

  // 4. Verify login with the updated password
  const loginWithNewPass = await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { identifier: '9876543210', password: 'UpdatedSecret@2026' }
  );
  console.log('Login with new password status:', loginWithNewPass.status, 'success:', loginWithNewPass.body?.success);

  if (loginWithNewPass.body?.success) {
    console.log('User logged in successfully with the new password!');
  } else {
    throw new Error('Login with new password failed!');
  }

  // Restore password back to User@1234
  await makeRequest(
    { hostname: 'localhost', port: 5000, path: '/api/auth/forgot-password', method: 'POST', headers: { 'Content-Type': 'application/json' } },
    { identifier: '9876543210', newPassword: 'User@1234' }
  );
  console.log('Password reset back to default test credentials.');
}

testForgotPassword().catch(console.error);
