const mongoose = require('mongoose');

const requestActivitySchema = new mongoose.Schema(
  {
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SecurityRequest',
      required: true
    },
    action: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    titleMarathi: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    descriptionMarathi: {
      type: String,
      default: ''
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['USER', 'ADMIN', 'SYSTEM'],
      default: 'SYSTEM'
    }
  },
  {
    timestamps: true
  }
);

const RequestActivity = mongoose.model('RequestActivity', requestActivitySchema);

module.exports = RequestActivity;
