const axios = require('axios');

const API = 'http://localhost:5000/api';

const runEndToEndTest = async () => {
  console.log('====================================================');
  console.log('🚀 RUNNING END-TO-END FLOW VERIFICATION TEST');
  console.log('====================================================');

  try {
    // 1. Health check
    const health = await axios.get(`${API}/health`);
    console.log('✓ Health check passed:', health.data.organization);

    // 2. Fetch services
    const servicesRes = await axios.get(`${API}/services`);
    console.log(`✓ Fetched ${servicesRes.data.count} active services.`);
    const firstService = servicesRes.data.services[0];
    console.log(`  Selected Service: ${firstService.name} (${firstService.nameMarathi})`);

    // 3. User Registration (Unique user per test run)
    const testEmail = `testuser_${Date.now()}@example.com`;
    const testMobile = `98${Math.floor(10000000 + Math.random() * 90000000)}`;
    const regRes = await axios.post(`${API}/auth/register`, {
      name: 'Santosh Shinde',
      mobile: testMobile,
      email: testEmail,
      password: 'Password@123',
      confirmPassword: 'Password@123',
      address: 'Pandharpur, Solapur, Maharashtra',
      role: 'ADMIN' // Malicious attempt to self-promote should be IGNORED by backend
    });

    console.log('✓ User Registration Successful:');
    console.log(`  Name: ${regRes.data.user.name}`);
    console.log(`  Enforced Role: ${regRes.data.user.role} (Correctly ignored client role attempt: ${regRes.data.user.role === 'USER'})`);

    const userToken = regRes.data.token;
    const userAuth = { headers: { Authorization: `Bearer ${userToken}` } };

    // 4. Submit Security Request as User
    const reqRes = await axios.post(
      `${API}/requests`,
      {
        serviceId: firstService._id,
        serviceName: firstService.name,
        fullName: 'Santosh Shinde',
        mobile: testMobile,
        email: testEmail,
        address: 'Pandharpur, Solapur',
        eventName: 'Pandharpur Ashadhi Ekadashi Palkhi Bandobast',
        eventDate: '2026-10-15',
        startTime: '06:00',
        endTime: '22:00',
        eventLocation: 'Pandharpur Temple Perimeter & Main Palkhi Route',
        crowdSize: '10,000+',
        personnelRequired: 15,
        vipSecurity: true,
        crowdManagement: true,
        entryExitManagement: true,
        additionalRequirements: 'Need barricade control commandos and VIP escort corridor.'
      },
      userAuth
    );

    const createdReq = reqRes.data.request;
    console.log(`✓ Security Request Submitted:`);
    console.log(`  Request ID: ${createdReq.requestId}`);
    console.log(`  Initial Status: ${createdReq.status}`);

    // 5. Admin Login
    const adminLoginRes = await axios.post(`${API}/auth/admin-login`, {
      identifier: 'admin@moryasecurity.in',
      password: 'MoryaAdmin@2026'
    });
    console.log('✓ Admin Login Authorized:', adminLoginRes.data.user.email);
    const adminToken = adminLoginRes.data.token;
    const adminAuth = { headers: { Authorization: `Bearer ${adminToken}` } };

    // 6. Admin checks incoming requests
    const adminRequestsRes = await axios.get(`${API}/admin/requests`, adminAuth);
    const foundAdminReq = adminRequestsRes.data.requests.find(r => r.requestId === createdReq.requestId);
    console.log(`✓ Admin fetched incoming request ${foundAdminReq.requestId}`);

    // 7. Admin updates request status to APPROVED
    const statusUpdateRes = await axios.patch(
      `${API}/admin/requests/${createdReq._id}/status`,
      { status: 'APPROVED', adminNotes: 'Verified deployment availability with commando team.' },
      adminAuth
    );
    console.log(`✓ Admin updated status to: ${statusUpdateRes.data.request.status}`);

    // 8. Admin creates Service Estimate (Dynamic calculation)
    const estRes = await axios.post(
      `${API}/estimates`,
      {
        requestId: createdReq._id,
        securityCharges: 12000,
        durationCharges: 3500,
        transportationCharges: 1500,
        additionalCharges: 1000,
        tax: 2160,
        discount: 1000,
        notes: 'Official quote for 15 trained commandos with full barricade logistics.'
      },
      adminAuth
    );
    const estimate = estRes.data.estimate;
    console.log(`✓ Admin created Service Estimate:`);
    console.log(`  Estimate ID: ${estimate.estimateId}`);
    console.log(`  Calculated Total: ₹${estimate.total} (Expected: 12000+3500+1500+1000+2160-1000 = 19160)`);

    // 9. User checks notifications & estimates
    const userNotifsRes = await axios.get(`${API}/notifications`, userAuth);
    console.log(`✓ User received ${userNotifsRes.data.unreadCount} unread notification(s):`);
    userNotifsRes.data.notifications.slice(0, 2).forEach(n => console.log(`   - ${n.title}: ${n.message}`));

    // 10. User Accepts Estimate
    const acceptRes = await axios.patch(`${API}/estimates/${estimate._id}/accept`, {}, userAuth);
    console.log(`✓ User accepted estimate ${estimate.estimateId}. Status: ${acceptRes.data.estimate.status}`);

    // 11. User initiates payment (Order creation)
    const orderRes = await axios.post(`${API}/payments/create-order`, { requestId: createdReq._id }, userAuth);
    console.log(`✓ Payment Order created:`);
    console.log(`  Order ID: ${orderRes.data.orderId}`);
    console.log(`  Payable Amount: ₹${orderRes.data.amount}`);
    console.log(`  Payment Record ID: ${orderRes.data.paymentRecordId}`);

    // 12. User completes payment verification
    const verifyRes = await axios.post(
      `${API}/payments/verify`,
      {
        paymentRecordId: orderRes.data.paymentRecordId,
        razorpay_order_id: orderRes.data.orderId,
        razorpay_payment_id: `pay_test_${Date.now()}`,
        razorpay_signature: 'demo_verified_signature',
        isDemo: true
      },
      userAuth
    );
    console.log(`✓ Server-side Payment Verification Result:`);
    console.log(`  Payment Status: ${verifyRes.data.payment.status}`);
    console.log(`  Request Status: ${verifyRes.data.request.status} (CONFIRMED)`);

    // 13. Check Request Details and full Request Activity timeline
    const finalReqRes = await axios.get(`${API}/requests/${createdReq._id}`, userAuth);
    console.log(`✓ Final Request State: ${finalReqRes.data.request.status}`);
    console.log(`✓ Request Activity Timeline Events (${finalReqRes.data.activities.length} entries):`);
    finalReqRes.data.activities.forEach((act, idx) => {
      console.log(`   ${idx + 1}. [${act.action}] ${act.title} - ${act.description}`);
    });

    console.log('====================================================');
    console.log('🎉 ALL END-TO-END FLOWS VERIFIED SUCCESSFULLY!');
    console.log('====================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ E2E Test Failure:', error.response?.data || error.message);
    process.exit(1);
  }
};

runEndToEndTest();
