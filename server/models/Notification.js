const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    type: {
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
    message: {
      type: String,
      required: true
    },
    messageMarathi: {
      type: String,
      default: ''
    },
    relatedRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SecurityRequest'
    },
    read: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
