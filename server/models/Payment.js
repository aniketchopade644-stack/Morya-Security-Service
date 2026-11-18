const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    paymentId: {
      type: String,
      unique: true,
      required: true
    },
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SecurityRequest',
      required: true
    },
    estimate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceEstimate',
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'phonepe_qr', 'qr'],
      default: 'phonepe_qr'
    },
    gateway: {
      type: String,
      default: 'PHONEPE_QR'
    },
    gatewayPaymentReference: {
      type: String,
      default: ''
    },
    userSubmittedReference: {
      type: String,
      default: ''
    },
    userConfirmedAt: {
      type: Date
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verificationMethod: {
      type: String,
      enum: ['MANUAL_ADMIN', 'MERCHANT_API', 'BANK_API', 'NONE'],
      default: 'NONE'
    },
    razorpayOrderId: {
      type: String,
      default: ''
    },
    razorpayPaymentId: {
      type: String,
      default: ''
    },
    razorpaySignature: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['PENDING', 'PROCESSING', 'PAID', 'FAILED', 'REFUNDED'],
      default: 'PENDING'
    },
    paidAt: {
      type: Date
    },
    failureReason: {
      type: String,
      default: ''
    },
    refundedAt: {
      type: Date
    },
    notes: {
      type: String,
      default: ''
    },
    isDemo: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Database indexes for efficient lookups and integrity
paymentSchema.index({ request: 1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ status: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
