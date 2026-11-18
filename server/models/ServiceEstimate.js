const mongoose = require('mongoose');

const serviceEstimateSchema = new mongoose.Schema(
  {
    estimateId: {
      type: String,
      unique: true,
      required: true
    },
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SecurityRequest',
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    securityCharges: {
      type: Number,
      required: true,
      default: 0
    },
    durationCharges: {
      type: Number,
      default: 0
    },
    transportationCharges: {
      type: Number,
      default: 0
    },
    additionalCharges: {
      type: Number,
      default: 0
    },
    tax: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    },
    validUntil: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Default 7 days
    },
    notes: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED'],
      default: 'SENT'
    },
    rejectionReason: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

const ServiceEstimate = mongoose.model('ServiceEstimate', serviceEstimateSchema);

module.exports = ServiceEstimate;
