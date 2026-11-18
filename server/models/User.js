const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Please provide your email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    mobile: {
      type: String,
      required: [true, 'Please provide your mobile number'],
      trim: true,
      match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit mobile number']
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
      type: String,
      enum: ['USER', 'ADMIN'],
      default: 'USER'
    },
    address: {
      type: String,
      default: ''
    },
    fcmTokens: [
      {
        token: {
          type: String,
          required: true
        },
        deviceType: {
          type: String,
          enum: ['desktop', 'android', 'ios', 'mobile', 'browser', 'unknown'],
          default: 'browser'
        },
        userAgent: {
          type: String,
          default: ''
        },
        createdAt: {
          type: Date,
          default: Date.now
        },
        lastSeenAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

// Hash password before saving
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Omit password from responses
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

// Register or update an FCM token for push notifications
userSchema.methods.addFcmToken = async function (token, deviceType = 'browser', userAgent = '') {
  if (!token) return;
  if (!this.fcmTokens) this.fcmTokens = [];
  this.fcmTokens = this.fcmTokens.filter((t) => t.token !== token);
  this.fcmTokens.push({
    token,
    deviceType,
    userAgent,
    createdAt: new Date(),
    lastSeenAt: new Date()
  });
  if (this.fcmTokens.length > 10) {
    this.fcmTokens = this.fcmTokens.slice(-10);
  }
  return this.save();
};

// Remove an FCM token (e.g. on logout or permission revocation)
userSchema.methods.removeFcmToken = async function (token) {
  if (!token || !this.fcmTokens) return;
  this.fcmTokens = this.fcmTokens.filter((t) => t.token !== token);
  return this.save();
};

const User = mongoose.model('User', userSchema);

module.exports = User;
