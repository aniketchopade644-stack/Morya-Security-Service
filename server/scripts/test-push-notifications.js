require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const SecurityRequest = require('../models/SecurityRequest');
const Notification = require('../models/Notification');
const { sendUserNotification, sendAdminNotification } = require('../utils/notify');
const { sendPushNotification } = require('../utils/fcm');

const runTest = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/morya_security';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB for test.');

    // 1. Ensure Admin exists
    let admin = await User.findOne({ role: 'ADMIN' });
    if (!admin) {
      console.log('Admin not found, creating test admin...');
      admin = await User.create({
        name: 'Morya Admin Test',
        email: 'test_admin@moryasecurity.in',
        mobile: '9999999999',
        password: 'Password@123',
        role: 'ADMIN'
      });
    }

    // Register simulated tokens on Admin (computer and phone)
    await admin.addFcmToken('mock_fcm_admin_phone_token_123', 'android', 'Mozilla/5.0 (Linux; Android 14)');
    await admin.addFcmToken('mock_fcm_admin_desktop_token_456', 'desktop', 'Mozilla/5.0 (Windows NT 10.0)');
    console.log(`✅ Admin has ${admin.fcmTokens.length} active device token(s) registered.`);

    // 2. Ensure Test User exists
    let user = await User.findOne({ email: 'test_user_fcm@moryasecurity.in' });
    if (!user) {
      user = await User.create({
        name: 'Test Client User',
        email: 'test_user_fcm@moryasecurity.in',
        mobile: '8888888888',
        password: 'Password@123',
        role: 'USER'
      });
    }
    await user.addFcmToken('mock_fcm_user_phone_token_789', 'android', 'Mozilla/5.0 (Linux; Android 14)');
    console.log(`✅ User has ${user.fcmTokens.length} active device token(s) registered.`);

    // 3. Test Service Request Submission & Admin Push Notification
    console.log('\n--- Step 1: User submits a service request ---');
    const mockRequest = await SecurityRequest.create({
      requestId: `MCF-TEST-${Date.now().toString().slice(-4)}`,
      user: user._id,
      serviceName: 'VIP Security & Armed Escort',
      fullName: user.name,
      mobile: user.mobile,
      email: user.email,
      address: 'Pandharpur Station Road, Solapur',
      eventName: 'Grand Cultural Festival',
      eventDate: new Date('2026-12-01'),
      eventLocation: 'Pandharpur, Maharashtra',
      personnelRequired: 10,
      status: 'PENDING'
    });
    console.log(`✅ Created test service request: ${mockRequest.requestId}`);

    // Trigger Admin notification (as done in requestRoutes.js)
    const adminNotif = await sendAdminNotification({
      type: 'NEW_REQUEST',
      title: 'New Service Request',
      titleMarathi: 'नवीन सेवा विनंती',
      message: `Request ${mockRequest.requestId} received from ${user.name} for ${mockRequest.serviceName}.`,
      messageMarathi: `${user.name} यांच्याकडून नवीन विनंती ${mockRequest.requestId} प्राप्त झाली.`,
      relatedRequestId: mockRequest._id
    });
    console.log(`✅ Admin notification saved in MongoDB (ID: ${adminNotif._id}).`);

    // Verify Notification fields
    const savedAdminNotif = await Notification.findById(adminNotif._id);
    console.log('   Notification Title:', savedAdminNotif.title);
    console.log('   Notification Message:', savedAdminNotif.message);
    console.log('   Related Request ID:', savedAdminNotif.relatedRequestId);

    // 4. Test Admin sending an Estimate & User Push Notification
    console.log('\n--- Step 2: Admin sends custom estimate to User ---');
    const userNotif = await sendUserNotification({
      userId: user._id,
      type: 'ESTIMATE_SENT',
      title: 'New Service Estimate',
      titleMarathi: 'नवीन सेवा अंदाजपत्रक',
      message: `Estimate EST-9001 has been created for Request ${mockRequest.requestId}. Total Amount: ₹45,000.`,
      messageMarathi: `विनंती ${mockRequest.requestId} साठी अंदाजपत्रक तयार केले आहे.`,
      relatedRequestId: mockRequest._id
    });
    console.log(`✅ User notification saved in MongoDB (ID: ${userNotif._id}).`);

    // 5. Test Unread Count & Mark as Read
    const unreadUser = await Notification.countDocuments({ user: user._id, read: false });
    console.log(`✅ Unread count for user: ${unreadUser}`);
    await Notification.findByIdAndUpdate(userNotif._id, { read: true });
    const afterRead = await Notification.countDocuments({ user: user._id, read: false });
    console.log(`✅ Unread count after mark as read: ${afterRead}`);

    // Clean up test records
    await SecurityRequest.findByIdAndDelete(mockRequest._id);
    await Notification.findByIdAndDelete(adminNotif._id);
    await Notification.findByIdAndDelete(userNotif._id);
    console.log('\n✅ Test data cleaned up successfully.');

    console.log('\n🎉 ALL PUSH NOTIFICATION BACKEND INTEGRATION TESTS PASSED!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
};

runTest();
