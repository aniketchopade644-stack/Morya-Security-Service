const crypto = require('crypto');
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

async function testWebhook() {
  console.log('Testing Razorpay Webhook Signature Verification...');
  const secret = 'morya_security_webhook_secret_2026';
  const payload = JSON.stringify({
    event: 'payment.captured',
    payload: {
      payment: {
        entity: {
          id: 'pay_webhook_test_123',
          order_id: 'order_nonexistent_999',
          amount: 500000,
          status: 'captured'
        }
      }
    }
  });

  const validSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  const res = await makeRequest(
    {
      hostname: 'localhost',
      port: 5000,
      path: '/api/payments/webhook',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': validSignature
      }
    },
    payload
  );

  console.log('Webhook response status:', res.status, res.body);
  if (res.status === 200 && res.body?.status === 'ok') {
    console.log('Webhook verified signature and responded with status ok!');
  } else {
    throw new Error('Webhook failed verification test');
  }
}

testWebhook().catch(console.error);
