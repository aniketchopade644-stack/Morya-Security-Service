const mongoose = require('mongoose');

const adminEmailChangeRequestSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    currentEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    newEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    status: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'CANCELLED', 'EXPIRED'],
      default: 'PENDING',
      index: true
    },
    used: {
      type: Boolean,
      default: false
    },
    expiresAt: {
      type: Date,
      required: true
    },
    verifiedAt: {
      type: Date,
      default: null
    },
    cancelledAt: {
      type: Date,
      default: null
    },
    requestedIp: {
      type: String,
      default: ''
    },
    requestedUserAgent: {
      type: String,
      default: ''
    },
    verifiedIp: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Automatically clean up old records 7 days after expiration so recent
// expired/used requests can still report accurate feedback before removal.
adminEmailChangeRequestSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 7 }
);

const AdminEmailChangeRequest = mongoose.model(
  'AdminEmailChangeRequest',
  adminEmailChangeRequestSchema
);

module.exports = AdminEmailChangeRequest;
