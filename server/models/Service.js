const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    nameMarathi: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    descriptionMarathi: {
      type: String,
      required: true
    },
    details: {
      type: String,
      default: ''
    },
    icon: {
      type: String,
      default: 'ShieldCheck'
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Service = mongoose.model('Service', serviceSchema);

module.exports = Service;
