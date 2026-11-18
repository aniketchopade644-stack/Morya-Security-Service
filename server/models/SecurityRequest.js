const mongoose = require('mongoose');

const securityRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service'
    },
    serviceName: {
      type: String,
      required: true
    },
    fullName: {
      type: String,
      required: true
    },
    mobile: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    eventName: {
      type: String,
      required: true
    },
    eventDate: {
      type: Date,
      required: true
    },
    startTime: {
      type: String,
      default: ''
    },
    endTime: {
      type: String,
      default: ''
    },
    eventLocation: {
      type: String,
      required: true
    },
    crowdSize: {
      type: String,
      default: 'Under 500'
    },
    personnelRequired: {
      type: Number,
      required: true,
      min: [1, 'At least 1 security personnel must be requested']
    },
    vipSecurity: {
      type: Boolean,
      default: false
    },
    crowdManagement: {
      type: Boolean,
      default: false
    },
    entryExitManagement: {
      type: Boolean,
      default: false
    },
    additionalRequirements: {
      type: String,
      default: ''
    },
    document: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: [
        'PENDING',
        'UNDER_REVIEW',
        'APPROVED',
        'REJECTED',
        'QUOTATION_SENT',
        'QUOTATION_ACCEPTED',
        'PAYMENT_PENDING',
        'PAID',
        'CONFIRMED',
        'COMPLETED',
        'CANCELLED'
      ],
      default: 'PENDING'
    },
    adminNotes: {
      type: String,
      default: ''
    },
    rejectionReason: {
      type: String,
      default: ''
    },
    estimate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceEstimate'
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment'
    }
  },
  {
    timestamps: true
  }
);

const SecurityRequest = mongoose.model('SecurityRequest', securityRequestSchema);

module.exports = SecurityRequest;
