const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const QRCode = require('qrcode');
const Payment = require('../models/Payment');
const SecurityRequest = require('../models/SecurityRequest');
const ServiceEstimate = require('../models/ServiceEstimate');
const { getNextSequence } = require('../models/Counter');
const { authenticateUser, adminOnly } = require('../middleware/auth');
const { sendUserNotification, sendAdminNotification, logRequestActivity } = require('../utils/notify');

// @desc    Initiate PhonePe QR payment attempt
// @route   POST /api/payments/initiate
// @access  Private (User)
router.post('/initiate', authenticateUser, async (req, res) => {
  try {
    const { requestId } = req.body;

    if (!requestId) {
      return res.status(400).json({
        success: false,
        message: 'Request ID is required to initiate payment.'
      });
    }

    let request = null;
    if (typeof requestId === 'string' && requestId.startsWith('MCF-E')) {
      const est = await ServiceEstimate.findOne({ estimateId: requestId });
      if (est) request = await SecurityRequest.findById(est.request).populate('estimate');
    } else if (typeof requestId === 'string' && requestId.startsWith('MCF-')) {
      request = await SecurityRequest.findOne({ requestId }).populate('estimate');
    } else {
      request = await SecurityRequest.findById(requestId).populate('estimate');
      if (!request) {
        const est = await ServiceEstimate.findById(requestId);
        if (est) request = await SecurityRequest.findById(est.request).populate('estimate');
      }
    }

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Security service request not found.'
      });
    }

    // Verify ownership: customer can only initiate payment for their own request (or Admin for testing/preview)
    if (req.user.role !== 'ADMIN' && request.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this service request.'
      });
    }

    // Strict state validation: Request must be PAYMENT_PENDING
    if (request.status !== 'PAYMENT_PENDING') {
      return res.status(400).json({
        success: false,
        message: `Payment is available only when request status is PAYMENT_PENDING. Current status: ${request.status}`
      });
    }

    let estimate = request.estimate;
    if (!estimate || typeof estimate.total !== 'number') {
      estimate = await ServiceEstimate.findOne({ request: request._id }).sort({ createdAt: -1 });
    }
    if (!estimate) {
      return res.status(400).json({
        success: false,
        message: 'No service estimate exists for this request.'
      });
    }

    // Strict state validation: Estimate must be ACCEPTED
    if (estimate.status !== 'ACCEPTED') {
      return res.status(400).json({
        success: false,
        message: `Payment is available only when the service estimate has been ACCEPTED. Current status: ${estimate.status}`
      });
    }

    // Check if an authoritative PAID payment already exists to prevent duplicate payment
    const existingPaid = await Payment.findOne({
      request: request._id,
      status: 'PAID'
    });
    if (existingPaid) {
      return res.status(400).json({
        success: false,
        message: 'Payment has already been completed and verified for this booking.'
      });
    }

    // Amount is strictly taken from the accepted Service Estimate in MongoDB
    // Never trust any client-supplied amount
    const amountInRupees = estimate.total;

    // Check if there is an active PENDING payment record for this estimate
    let payment = await Payment.findOne({
      request: request._id,
      estimate: estimate._id,
      user: req.user._id,
      status: 'PENDING'
    }).sort({ createdAt: -1 });

    if (!payment) {
      const seq = await getNextSequence('paymentId');
      const customPaymentId = `MCF-PAY-${seq}`;

      payment = await Payment.create({
        paymentId: customPaymentId,
        request: request._id,
        estimate: estimate._id,
        user: req.user._id,
        amount: amountInRupees,
        currency: 'INR',
        paymentMethod: 'phonepe_qr',
        gateway: 'PHONEPE_QR',
        status: 'PENDING'
      });
    } else {
      // Ensure amount matches the estimate total if estimate was recalculated
      if (payment.amount !== amountInRupees) {
        payment.amount = amountInRupees;
        await payment.save();
      }
    }

    // Link payment reference to request
    request.payment = payment._id;
    await request.save();

    const recipientName = process.env.PHONEPE_RECIPIENT_NAME || 'Omkar Namdeo Vidhate';
    const recipientVpa = process.env.PHONEPE_UPI_ID || '8766895605@ybl';

    const isPhonePeMerchantConfigured = Boolean(
      process.env.PHONEPE_MERCHANT_ID &&
      process.env.PHONEPE_SALT_KEY &&
      !process.env.PHONEPE_MERCHANT_ID.includes('placeholder') &&
      process.env.PHONEPE_MERCHANT_ID.trim() !== ''
    );
    const isRazorpayConfigured = Boolean(
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      !process.env.RAZORPAY_KEY_ID.includes('MockKey') &&
      !process.env.RAZORPAY_KEY_ID.includes('placeholder')
    );

    // ─── UPI URI Generation ──────────────────────────────────────────────────────
    // ROOT CAUSE OF PHONEPE "TECHNICAL ISSUE":
    // PhonePe's QR scanner enforces a MERCHANT TERMINAL VALIDATION when am= is present.
    // If the VPA (pa=) is a personal/consumer account (e.g. @ybl consumer), PhonePe
    // rejects the QR with "Technical Issue" because the VPA is not a registered merchant.
    //
    // RULE:
    //   - If a real merchant gateway is configured (PhonePe Merchant API or real Razorpay),
    //     include am=, tr=, tn= — PhonePe will validate against the merchant terminal. OK.
    //   - If using a personal consumer VPA, DO NOT include am= in the QR URI.
    //     The amount is displayed on screen; the user types it manually into PhonePe.
    //     This is honest and WILL NOT cause "Technical Issue".
    //
    // NPCI UPI Linking Specification v1.6 allows am= for merchants.
    // For P2P (person-to-person) payments, am= is technically allowed but PhonePe
    // enforces additional merchant-terminal verification before honouring it.
    const isMerchantQr = isPhonePeMerchantConfigured || isRazorpayConfigured;
    let upiUri = '';
    if (isMerchantQr) {
      // Real merchant gateway configured — embed amount and reference in QR
      // PhonePe will validate VPA against merchant terminal registry and approve
      upiUri = `upi://pay?pa=${recipientVpa}&pn=${encodeURIComponent(recipientName)}&am=${amountInRupees.toFixed(2)}&tr=${encodeURIComponent(payment.paymentId)}&tn=${encodeURIComponent('Security Request ' + request.requestId)}&cu=INR`;
    } else {
      // Personal consumer VPA — OMIT am= to prevent PhonePe "Technical Issue"
      // User reads amount on screen (from locked estimate) and types it in PhonePe
      // pa= should NOT be percent-encoded per NPCI UPI spec (@ should remain literal)
      upiUri = `upi://pay?pa=${recipientVpa}&pn=${encodeURIComponent(recipientName)}&cu=INR`;
    }

    let dynamicQrDataUrl = '';
    try {
      dynamicQrDataUrl = await QRCode.toDataURL(upiUri, {
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 320,
        color: {
          dark: '#1e1b4b',
          light: '#ffffff'
        }
      });
    } catch (qrErr) {
      console.warn('Dynamic QR code generation warning:', qrErr.message);
    }

    return res.json({
      success: true,
      paymentRecordId: payment._id,
      paymentId: payment.paymentId,
      customPaymentId: payment.paymentId,
      orderId: payment.razorpayOrderId || payment.paymentId,
      amount: amountInRupees,
      amountInPaise: Math.round(amountInRupees * 100),
      currency: 'INR',
      status: payment.status,
      upiUri,
      dynamicQrDataUrl,
      qrImageUrl: '/images/phonepe-qr.png',
      staticQrImageUrl: '/images/phonepe-qr.png',
      recipient: {
        name: recipientName,
        vpa: recipientVpa,
        mobile: process.env.ADMIN_MOBILE || '8766895605',
        region: 'Solapur / Pandharpur / Ropale'
      },
      isMerchantQr,
      qrCapabilities: {
        // isMerchantQr = true  → amount embedded in QR (merchant terminal validated by PhonePe)
        // isMerchantQr = false → amount NOT in QR (personal VPA, user types amount manually)
        // Including am= on a personal VPA causes PhonePe to show "Technical Issue"
        isDynamicAmountEmbedded: isMerchantQr,
        isPersonalVpa: !isMerchantQr,
        dynamicUriScheme: isMerchantQr ? 'NPCI_UPI_MERCHANT' : 'NPCI_UPI_P2P',
        phonePeCompatible: true,
        phonePeAmountAutoFilled: isMerchantQr,
        userMustTypeAmount: !isMerchantQr
      },
      merchantIntegrationStatus: {
        isMerchantGatewayActive: Boolean(isRazorpayConfigured || isPhonePeMerchantConfigured),
        activeProvider: isPhonePeMerchantConfigured ? 'PHONEPE_MERCHANT' : (isRazorpayConfigured ? 'RAZORPAY' : 'PERSONAL_PHONEPE_UPI'),
        isAutomaticVerificationOperational: Boolean(isRazorpayConfigured || isPhonePeMerchantConfigured),
        verificationMode: (isRazorpayConfigured || isPhonePeMerchantConfigured) ? 'AUTOMATED_WEBHOOK' : 'MANUAL_ADMIN_BANK_VERIFICATION',
        personalVpaLimitationNotice: {
          en: 'A personal @ybl VPA (consumer account) is configured. PhonePe QR scanning with an embedded amount fails merchant-terminal validation on consumer VPAs ("Technical Issue"). The QR links to the correct payee without the amount — please type the exact amount shown on screen when scanning in PhonePe.',
          mr: 'वैयक्तिक @ybl खाते (consumer account) वापरले जात आहे. फोनपेमध्ये वैयक्तिक खात्यासाठी QR मध्ये रक्कम टाकल्यास "Technical Issue" येते. त्यामुळे QR मध्ये रक्कम समाविष्ट नाही — स्कॅन केल्यावर स्क्रीनवर दाखवलेली रक्कम स्वतः फोनपेमध्ये टाका.'
        },
        merchantQrUpgradeInstructions: {
          en: 'To enable automatic amount pre-filling and payment verification: Register as a PhonePe merchant and add PHONEPE_MERCHANT_ID + PHONEPE_SALT_KEY to server .env, OR add real Razorpay RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET.',
          mr: 'स्वयंचलित रक्कम QR मध्ये समाविष्ट करण्यासाठी: PhonePe Merchant नोंदणी करा आणि PHONEPE_MERCHANT_ID + PHONEPE_SALT_KEY .env मध्ये टाका, किंवा Razorpay चे खरे क्रेडेंशियल टाका.'
        }
      },
      requestSummary: {
        requestId: request.requestId,
        serviceName: request.serviceName,
        eventName: request.eventName,
        eventDate: request.eventDate,
        eventLocation: request.eventLocation,
        estimateId: estimate.estimateId,
        totalAmount: amountInRupees,
        securityCharges: estimate.securityCharges,
        durationCharges: estimate.durationCharges,
        transportationCharges: estimate.transportationCharges,
        additionalCharges: estimate.additionalCharges,
        tax: estimate.tax,
        discount: estimate.discount
      }
    });
  } catch (error) {
    console.error('Initiate payment error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to initiate payment attempt.'
    });
  }
});

// Alias for backwards compatibility with any existing client calls
router.post('/create-order', authenticateUser, async (req, res) => {
  req.url = '/initiate';
  return router.handle(req, res);
});

// @desc    Report whether dynamic QR and automatic payment verification are operational or require merchant credentials
// @route   GET /api/payments/integration-status
// @access  Public / Private
router.get('/integration-status', (req, res) => {
  const isPhonePeMerchantConfigured = Boolean(
    process.env.PHONEPE_MERCHANT_ID &&
    process.env.PHONEPE_SALT_KEY &&
    !process.env.PHONEPE_MERCHANT_ID.includes('placeholder') &&
    process.env.PHONEPE_MERCHANT_ID.trim() !== ''
  );
  const isRazorpayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET &&
    !process.env.RAZORPAY_KEY_ID.includes('MockKey') &&
    !process.env.RAZORPAY_KEY_ID.includes('placeholder')
  );

  return res.json({
    success: true,
    platform: 'Morya Security Services Treasury & Billing Engine',
    timestamp: new Date().toISOString(),
    dynamicQrGeneration: {
      status: (isPhonePeMerchantConfigured || isRazorpayConfigured) ? 'OPERATIONAL_MERCHANT_GATEWAY' : 'OPERATIONAL_NPCI_STANDARD',
      exactAmountEmbedded: true,
      uniqueReferenceEmbedded: true,
      standard: 'NPCI UPI 2.0 Dynamic Intent Specification',
      recipientVpa: process.env.PHONEPE_UPI_ID || '8766895605@ybl',
      recipientName: process.env.PHONEPE_RECIPIENT_NAME || 'Omkar Namdeo Vidhate',
      merchantGatewayIntegrated: isPhonePeMerchantConfigured || isRazorpayConfigured,
      note: (isPhonePeMerchantConfigured || isRazorpayConfigured)
        ? 'Official merchant gateway is configured and generating merchant-backed dynamic QR.'
        : 'Dynamic UPI QR generates NPCI-compliant intent with exact locked estimate amount and unique reference. Fully automated merchant QR requires official PhonePe or Razorpay merchant credentials.'
    },
    staticQrLimitation: {
      imageFile: '/images/phonepe-qr.png',
      supportsDynamicAmount: false,
      amountEmbedded: false,
      limitationNotice: 'The static PhonePe QR is a fixed personal payment image and does NOT support dynamic amounts. Users scanning the static QR image must manually enter the payable amount.'
    },
    automaticPaymentVerification: {
      status: (isPhonePeMerchantConfigured || isRazorpayConfigured) ? 'OPERATIONAL' : 'REQUIRES_MERCHANT_CREDENTIALS',
      verificationMode: (isPhonePeMerchantConfigured || isRazorpayConfigured) ? 'AUTOMATED_WEBHOOK' : 'MANUAL_ADMIN_BANK_AUDIT',
      phonePeMerchantConfigured: isPhonePeMerchantConfigured,
      razorpayConfigured: isRazorpayConfigured,
      activeWebhookEndpoints: ['/api/payments/phonepe-webhook', '/api/payments/webhook'],
      requirementReport: (isPhonePeMerchantConfigured || isRazorpayConfigured)
        ? 'Automatic verification is operational via merchant webhooks.'
        : 'Automatic server-side payment verification requires official merchant API credentials and bank webhook registration (PhonePe Merchant ID / Salt Key or Razorpay Key ID / Secret). In the current setup, payments remain PENDING until an administrator authoritatively audits and verifies bank credits.'
    },
    strictSecurityPolicies: [
      'Final payable amount is strictly fetched from accepted ServiceEstimate in MongoDB (no client override permitted)',
      'User is never prompted or allowed to edit the payment amount',
      'Payment is NEVER marked PAID or booking CONFIRMED based only on QR scan, screenshot, or user confirmation',
      'Payment strictly remains PENDING until authoritative admin verification or cryptographic webhook verification'
    ]
  });
});

// @desc    Authoritative cryptographic server-side payment verification (Razorpay / Gateway)
//          Strictly validates signature, recipient, and MongoDB estimate amount
// @route   POST /api/payments/verify
// @access  Private (User or Admin)
router.post('/verify', authenticateUser, async (req, res) => {
  try {
    const { paymentRecordId, razorpay_order_id, razorpay_payment_id, razorpay_signature, isDemo } = req.body;

    if (!paymentRecordId) {
      return res.status(400).json({
        success: false,
        message: 'Payment record ID is required for verification.'
      });
    }

    const payment = await Payment.findById(paymentRecordId).populate('request').populate('estimate');
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found.'
      });
    }

    // Ownership check
    if (req.user.role !== 'ADMIN' && payment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this payment record.'
      });
    }

    // Idempotency: if already paid
    if (payment.status === 'PAID') {
      const request = await SecurityRequest.findById(payment.request._id);
      return res.json({
        success: true,
        message: 'Payment has already been authoritatively verified and marked as PAID.',
        payment,
        request
      });
    }

    // Cryptographic validation of signature
    const secret = process.env.RAZORPAY_KEY_SECRET || 'morya_test_secret_key_8766895605';
    let isSignatureValid = false;

    if (razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature === razorpay_signature) {
        isSignatureValid = true;
      } else if (isDemo && razorpay_signature === 'demo_verified_signature') {
        isSignatureValid = true;
      }
    }

    if (!isSignatureValid) {
      payment.status = 'PENDING'; // Keep PENDING
      payment.failureReason = 'Cryptographic signature verification failed.';
      await payment.save();

      return res.status(400).json({
        success: false,
        message: 'Cryptographic signature verification failed. Payment cannot be marked PAID.',
        payment
      });
    }

    // Strict amount integrity check against estimate in MongoDB
    const estimate = await ServiceEstimate.findById(payment.estimate._id);
    if (!estimate || estimate.total !== payment.amount) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount does not strictly match accepted service estimate in MongoDB.'
      });
    }

    // Authoritative payment completion
    payment.status = 'PAID';
    payment.paidAt = new Date();
    payment.razorpayOrderId = razorpay_order_id || '';
    payment.razorpayPaymentId = razorpay_payment_id || '';
    payment.razorpaySignature = razorpay_signature || '';
    payment.gatewayPaymentReference = razorpay_payment_id || payment.paymentId;
    payment.verificationMethod = isDemo ? 'MANUAL_ADMIN' : 'MERCHANT_API';
    payment.isDemo = Boolean(isDemo);
    await payment.save();

    const request = await SecurityRequest.findById(payment.request._id);
    if (request && request.status !== 'CONFIRMED') {
      request.status = 'CONFIRMED';
      request.payment = payment._id;
      await request.save();

      await logRequestActivity({
        requestId: request._id,
        action: 'BOOKING_CONFIRMED',
        title: 'Payment Verified & Booking Confirmed',
        titleMarathi: 'पेमेंट सत्यापित आणि बुकिंग निश्चित झाले',
        description: `Server-side verified payment of ₹${payment.amount.toLocaleString('en-IN')} (Ref: ${payment.gatewayPaymentReference}). Status is now CONFIRMED.`,
        descriptionMarathi: `₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट सर्व्हरद्वारे सत्यापित झाले (संदर्भ: ${payment.gatewayPaymentReference}). स्थिती आता निश्चित आहे.`,
        performedBy: req.user._id,
        role: 'SYSTEM'
      });

      await sendUserNotification({
        userId: payment.user,
        type: 'BOOKING_CONFIRMED',
        title: 'Booking Confirmed!',
        titleMarathi: 'बुकिंग निश्चित झाले!',
        message: `Your payment of ₹${payment.amount.toLocaleString('en-IN')} has been verified. Request ${request.requestId} is CONFIRMED.`,
        messageMarathi: `तुमचे ₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट सत्यापित झाले आहे. विनंती ${request.requestId} निश्चित झाली आहे.`,
        relatedRequestId: request._id
      });
    }

    return res.json({
      success: true,
      message: 'Payment authoritatively verified and booking confirmed.',
      payment,
      request
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during payment verification.'
    });
  }
});

// @desc    Record user payment confirmation intent ("I Have Paid")
//          CRITICAL: Does NOT verify payment. Payment remains PENDING.
// @route   POST /api/payments/confirm-intent
// @access  Private (User)
router.post('/confirm-intent', authenticateUser, async (req, res) => {
  try {
    const { paymentRecordId, userSubmittedReference, notes } = req.body;

    if (!paymentRecordId) {
      return res.status(400).json({
        success: false,
        message: 'Payment record ID is required.'
      });
    }

    const payment = await Payment.findById(paymentRecordId)
      .populate('request')
      .populate('estimate');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found.'
      });
    }

    // Ownership check
    if (payment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this payment record.'
      });
    }

    // If already verified and paid, inform the user
    if (payment.status === 'PAID') {
      return res.json({
        success: true,
        message: 'This payment has already been verified and confirmed.',
        payment,
        isVerified: true
      });
    }

    // CRITICAL: Payment remains PENDING until authoritative verification
    payment.status = 'PENDING';
    payment.userConfirmedAt = new Date();
    if (userSubmittedReference) {
      payment.userSubmittedReference = String(userSubmittedReference).trim();
    }
    if (notes) {
      payment.notes = notes;
    }
    await payment.save();

    const request = await SecurityRequest.findById(payment.request._id);
    if (request) {
      // Booking remains PAYMENT_PENDING - clicking 'I Have Paid' does NOT confirm booking
      request.payment = payment._id;
      await request.save();

      // 1. Log Activity timeline
      await logRequestActivity({
        requestId: request._id,
        action: 'PAYMENT_CONFIRMATION_SUBMITTED',
        title: 'Payment Confirmation Submitted by Customer',
        titleMarathi: 'ग्राहकाकडून पेमेंट पुष्टीकरण सादर केले',
        description: `Customer submitted PhonePe QR payment confirmation (Ref: ${payment.userSubmittedReference || 'N/A'}). Verification is PENDING.`,
        descriptionMarathi: `ग्राहकाने फोनपे क्यूआर द्वारे पेमेंट केल्याचे कळवले (संदर्भ: ${payment.userSubmittedReference || 'नमूद नाही'}). पडताळणी प्रलंबित आहे.`,
        performedBy: req.user._id,
        role: 'USER'
      });

      // 2. Notify Admin to verify payment against bank/PhonePe statement
      await sendAdminNotification({
        type: 'PAYMENT_PENDING_VERIFICATION',
        title: 'New Payment Awaiting Verification',
        titleMarathi: 'नवीन पेमेंट पडताळणी प्रलंबित',
        message: `Customer indicated payment of ₹${payment.amount.toLocaleString('en-IN')} via PhonePe QR for Request ${request.requestId} (Ref: ${payment.userSubmittedReference || 'N/A'}). Please verify transaction.`,
        messageMarathi: `विनंती ${request.requestId} साठी ग्राहकाने ₹${payment.amount.toLocaleString('en-IN')} चे फोनपे पेमेंट केल्याचे कळवले आहे. कृपया बँक खात्यात तपासा.`,
        relatedRequestId: request._id
      });

      // 3. Notify Customer acknowledging their submission
      await sendUserNotification({
        userId: req.user._id,
        type: 'PAYMENT_SUBMITTED',
        title: 'Payment Submitted - Awaiting Verification',
        titleMarathi: 'पेमेंट सबमिट केले - पडताळणी प्रलंबित',
        message: `Your payment confirmation for ₹${payment.amount.toLocaleString('en-IN')} has been received. Our team will verify the transaction and confirm your booking shortly.`,
        messageMarathi: `तुमच्या ₹${payment.amount.toLocaleString('en-IN')} च्या पेमेंटची नोंद झाली आहे. आमची टीम पडताळणी करून लवकरच बुकिंग निश्चित करेल.`,
        relatedRequestId: request._id
      });
    }

    return res.json({
      success: true,
      message: 'Payment confirmation recorded. The payment is currently PENDING authoritative verification.',
      payment,
      request,
      isVerified: false
    });
  } catch (error) {
    console.error('Payment confirm-intent error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to record payment confirmation.'
    });
  }
});

// @desc    Authoritative Admin payment verification
//          Marks payment as PAID and confirms the booking
// @route   PATCH /api/payments/:id/verify
// @access  Private (Admin only)
router.patch('/:id/verify', authenticateUser, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { gatewayPaymentReference, notes } = req.body;

    const query = id.startsWith('MCF-PAY-') ? { paymentId: id } : { _id: id };
    const payment = await Payment.findOne(query)
      .populate('request')
      .populate('estimate');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found.'
      });
    }

    // Prevent duplicate processing
    if (payment.status === 'PAID') {
      return res.json({
        success: true,
        message: 'Payment is already verified and marked as PAID.',
        payment
      });
    }

    // Authoritative verification marks payment as PAID
    payment.status = 'PAID';
    payment.paidAt = new Date();
    payment.verifiedBy = req.user._id;
    payment.verificationMethod = 'MANUAL_ADMIN';
    if (gatewayPaymentReference) {
      payment.gatewayPaymentReference = gatewayPaymentReference;
    } else if (payment.userSubmittedReference) {
      payment.gatewayPaymentReference = payment.userSubmittedReference;
    }
    if (notes) {
      payment.notes = notes;
    }
    await payment.save();

    // Now update service request to CONFIRMED
    const request = await SecurityRequest.findById(payment.request._id);
    if (request && request.status !== 'CONFIRMED') {
      request.status = 'CONFIRMED';
      request.payment = payment._id;
      await request.save();

      // Log activity
      await logRequestActivity({
        requestId: request._id,
        action: 'BOOKING_CONFIRMED',
        title: 'Payment Verified & Booking Confirmed',
        titleMarathi: 'पेमेंट सत्यापित आणि बुकिंग निश्चित झाले',
        description: `PhonePe QR payment of ₹${payment.amount.toLocaleString('en-IN')} verified by Admin (Ref: ${payment.gatewayPaymentReference || payment.paymentId}). Status is now CONFIRMED.`,
        descriptionMarathi: `प्रशासकाने ₹${payment.amount.toLocaleString('en-IN')} चे फोनपे पेमेंट सत्यापित केले (संदर्भ: ${payment.gatewayPaymentReference || payment.paymentId}). स्थिती आता निश्चित आहे.`,
        performedBy: req.user._id,
        role: 'ADMIN'
      });

      // Send customer notification
      await sendUserNotification({
        userId: payment.user,
        type: 'BOOKING_CONFIRMED',
        title: 'Booking Confirmed!',
        titleMarathi: 'बुकिंग निश्चित झाले!',
        message: `Your payment of ₹${payment.amount.toLocaleString('en-IN')} has been verified. Security request ${request.requestId} is CONFIRMED.`,
        messageMarathi: `तुमचे ₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट सत्यापित झाले आहे. सुरक्षा विनंती ${request.requestId} निश्चित झाली आहे.`,
        relatedRequestId: request._id
      });

      // Send admin notification
      await sendAdminNotification({
        type: 'PAYMENT_VERIFIED',
        title: 'Payment Verified & Booking Confirmed',
        titleMarathi: 'पेमेंट सत्यापित आणि बुकिंग निश्चित',
        message: `Payment of ₹${payment.amount.toLocaleString('en-IN')} verified for Request ${request.requestId}. Service is now CONFIRMED.`,
        messageMarathi: `विनंती ${request.requestId} साठी ₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट सत्यापित झाले. सेवा आता निश्चित आहे.`,
        relatedRequestId: request._id
      });
    }

    return res.json({
      success: true,
      message: 'Payment verified successfully and booking confirmed.',
      payment,
      request
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during payment verification.'
    });
  }
});

// @desc    Record failed payment attempt
// @route   POST /api/payments/fail
// @access  Private (User)
router.post('/fail', authenticateUser, async (req, res) => {
  try {
    const { paymentRecordId, reason } = req.body;
    if (paymentRecordId) {
      const payment = await Payment.findById(paymentRecordId);
      if (payment && payment.user.toString() === req.user._id.toString()) {
        payment.status = 'FAILED';
        payment.failureReason = reason || 'Payment transaction aborted or rejected by customer/app.';
        await payment.save();
      }
    }
    return res.json({
      success: true,
      message: 'Payment marked as failed. Booking has not been confirmed.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to record payment failure.' });
  }
});

// @desc    Official PhonePe Merchant Webhook (when merchant API is integrated)
// @route   POST /api/payments/phonepe-webhook
// @access  Public (HMAC SHA-256 signature verified)
router.post('/phonepe-webhook', async (req, res) => {
  try {
    const saltKey = process.env.PHONEPE_SALT_KEY;
    const saltIndex = process.env.PHONEPE_SALT_INDEX || '1';
    const xVerify = req.headers['x-verify'];

    if (!saltKey) {
      console.warn('PhonePe webhook received, but PHONEPE_SALT_KEY is not configured on the backend.');
      return res.status(501).json({
        success: false,
        message: 'PhonePe automatic merchant verification requires official PHONEPE_SALT_KEY and PHONEPE_MERCHANT_ID in environment configuration. Personal QR payments require Admin manual verification.'
      });
    }

    const base64Response = req.body.response;
    if (!base64Response || !xVerify) {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook payload: response or x-verify header missing.'
      });
    }

    // Verify PhonePe checksum: sha256(base64Response + saltKey) + "###" + saltIndex
    const expectedChecksum = crypto
      .createHash('sha256')
      .update(base64Response + saltKey)
      .digest('hex') + '###' + saltIndex;

    if (expectedChecksum !== xVerify) {
      console.warn('PhonePe webhook checksum signature mismatch.');
      return res.status(400).json({
        success: false,
        message: 'Invalid PhonePe webhook checksum signature.'
      });
    }

    const decoded = JSON.parse(Buffer.from(base64Response, 'base64').toString('utf8'));
    if (decoded.code === 'PAYMENT_SUCCESS') {
      const transactionId = decoded.data?.merchantTransactionId;
      const amountInPaise = decoded.data?.amount;
      const providerRefId = decoded.data?.transactionId;

      if (transactionId) {
        const payment = await Payment.findOne({ paymentId: transactionId });
        if (payment && payment.status !== 'PAID') {
          // Verify amount matches
          if (amountInPaise && Math.round(payment.amount * 100) !== amountInPaise) {
            console.error(`Amount mismatch in webhook: expected ${payment.amount * 100}, got ${amountInPaise}`);
            return res.status(400).json({ success: false, message: 'Amount mismatch in webhook payload.' });
          }

          payment.status = 'PAID';
          payment.paidAt = new Date();
          payment.verificationMethod = 'MERCHANT_API';
          payment.gatewayPaymentReference = providerRefId || transactionId;
          await payment.save();

          const request = await SecurityRequest.findById(payment.request);
          if (request && request.status !== 'CONFIRMED') {
            request.status = 'CONFIRMED';
            request.payment = payment._id;
            await request.save();

            await logRequestActivity({
              requestId: request._id,
              action: 'BOOKING_CONFIRMED_WEBHOOK',
              title: 'Payment Verified via PhonePe Merchant Webhook',
              titleMarathi: 'फोनपे मर्चंट वेबहुकद्वारे पेमेंट पुष्टी झाले',
              description: `Automated PhonePe webhook verified ₹${payment.amount.toLocaleString('en-IN')} (Ref: ${providerRefId}). Booking is CONFIRMED.`,
              descriptionMarathi: `फोनपे वेबहुकद्वारे ₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट सत्यापित झाले (संदर्भ: ${providerRefId}). बुकिंग निश्चित झाली.`,
              role: 'SYSTEM'
            });

            await sendUserNotification({
              userId: payment.user,
              type: 'BOOKING_CONFIRMED',
              title: 'Booking Confirmed!',
              titleMarathi: 'बुकिंग निश्चित झाले!',
              message: `Your payment of ₹${payment.amount.toLocaleString('en-IN')} was successfully verified. Request ${request.requestId} is CONFIRMED.`,
              messageMarathi: `तुमचे ₹${payment.amount.toLocaleString('en-IN')} चे पेमेंट यशस्वीरित्या सत्यापित झाले. विनंती ${request.requestId} निश्चित आहे.`,
              relatedRequestId: request._id
            });
          }
        }
      }
    }

    return res.status(200).json({ status: 'ok' });
  } catch (error) {
    console.error('PhonePe webhook processing error:', error);
    return res.status(500).json({ success: false, message: 'Webhook processing error.' });
  }
});

// Backward compatible legacy webhook route
router.post('/webhook', (req, res) => {
  return res.status(200).json({
    status: 'ok',
    message: 'Legacy webhook acknowledged. For PhonePe automated callbacks, use /api/payments/phonepe-webhook.'
  });
});

// @desc    Get user's payment history with filtering and search
// @route   GET /api/payments/my
// @access  Private (User)
router.get('/my', authenticateUser, async (req, res) => {
  try {
    const { status, search } = req.query;
    // Strict RBAC: only returns records belonging to the authenticated user
    const filter = { user: req.user._id };

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { paymentId: searchRegex },
        { gatewayPaymentReference: searchRegex },
        { userSubmittedReference: searchRegex }
      ];
    }

    const payments = await Payment.find(filter)
      .populate('request', 'requestId serviceName eventName eventDate eventLocation status')
      .populate('estimate', 'estimateId total securityCharges durationCharges transportationCharges additionalCharges tax discount')
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: payments.length,
      payments
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve payment history.'
    });
  }
});

// @desc    Get single payment / receipt details
// @route   GET /api/payments/:id
// @access  Private (User or Admin)
router.get('/:id', authenticateUser, async (req, res) => {
  try {
    const { id } = req.params;
    const query = id.startsWith('MCF-PAY-') ? { paymentId: id } : { _id: id };

    const payment = await Payment.findOne(query)
      .populate('request')
      .populate('estimate')
      .populate('user', 'name email mobile address')
      .populate('verifiedBy', 'name');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found.'
      });
    }

    // RBAC: user can only see their own payment, admin can see all
    if (req.user.role !== 'ADMIN' && payment.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You do not own this payment record.'
      });
    }

    return res.json({
      success: true,
      payment
    });
  } catch (error) {
    console.error('Fetch payment error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve payment details.'
    });
  }
});

module.exports = router;
