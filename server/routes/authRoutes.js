const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authenticateUser } = require('../middleware/auth');

// Generate JWT token helper
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'morya_security_jwt_secret_production_grade_key_2026_9876543210',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { name, mobile, email, password, confirmPassword, address } = req.body;

    if (!name || !mobile || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, mobile number, email, and password.'
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Passwords do not match.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    // Check if user already exists with email or mobile
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const existingMobile = await User.findOne({ mobile });
    if (existingMobile) {
      return res.status(400).json({
        success: false,
        message: 'An account with this mobile number already exists.'
      });
    }

    // CRITICAL SECURITY ENFORCEMENT:
    // Regardless of what role was sent by the client, public registration ALWAYS creates role: 'USER'
    const user = await User.create({
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.toLowerCase().trim(),
      password,
      address: address ? address.trim() : '',
      role: 'USER' // Strict override
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration. Please try again.'
    });
  }
});

// @desc    User Login (Email or Mobile)
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const identifier = req.body.identifier || req.body.email || req.body.mobile;
    const password = req.body.password;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/mobile and password.'
      });
    }

    // Find by email or mobile
    const trimmedId = identifier.trim();
    const user = await User.findOne({
      $or: [
        { email: trimmedId.toLowerCase() },
        { mobile: trimmedId }
      ]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.'
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Incorrect password.'
      });
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login. Please try again.'
    });
  }
});

// @desc    Admin Login
// @route   POST /api/auth/admin-login
// @access  Public (Only users with role === 'ADMIN' are admitted)
router.post('/admin-login', async (req, res) => {
  try {
    const identifier = req.body.identifier || req.body.email || req.body.mobile;
    const password = req.body.password;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide admin email/mobile and password.'
      });
    }

    const trimmedId = identifier.trim();
    const user = await User.findOne({
      $or: [
        { email: trimmedId.toLowerCase() },
        { mobile: trimmedId }
      ]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.'
      });
    }

    const isMatch = await user.matchPassword(password);
    console.log('ADMIN LOGIN CHECK:', {
      userFound: !!user,
      email: user?.email,
      passwordMatched: isMatch,
      role: user?.role
    });
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid administrative credentials.'
      });
    }

    // Role check: Admin only
    if (user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have administrative authorization.'
      });
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      message: 'Admin authorization verified.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        address: user.address,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during admin login.'
    });
  }
});

// @desc    User Forgot / Reset Password
// @route   POST /api/auth/forgot-password
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const { identifier, newPassword } = req.body;

    if (!identifier || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide registered email or mobile and a new password.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const trimmedId = identifier.trim();
    const user = await User.findOne({
      $or: [
        { email: trimmedId.toLowerCase() },
        { mobile: trimmedId }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No registered user found with this email or mobile number.'
      });
    }

    // Set new password (will be automatically hashed by User.js pre-save hook)
    user.password = newPassword;
    await user.save();

    return res.json({
      success: true,
      message: 'Password has been reset successfully. You can now login with your new password.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while resetting password. Please try again.'
    });
  }
});

// @desc    Get Current User Profile
// @route   GET /api/auth/me
// @access  Private
router.get('/me', authenticateUser, async (req, res) => {
  return res.json({
    success: true,
    user: req.user
  });
});

module.exports = router;
