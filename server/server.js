require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const { getEmailConfigStatus } = require('./utils/email');
const { ensureDesignatedAdmin } = require('./utils/ensureDesignatedAdmin');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const requestRoutes = require('./routes/requestRoutes');
const estimateRoutes = require('./routes/estimateRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adminEmailRoutes = require('./routes/adminEmailRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Connect to MongoDB and verify single designated Admin role consistency
connectDB()
  .then(async () => {
    try {
      const result = await ensureDesignatedAdmin();
      if (result.status !== 'SKIPPED_NO_ENV') {
        console.log(`🛡️  Admin authorization check: ${result.status}`);
      }
    } catch (adminErr) {
      console.error('Admin authorization check failed:', adminErr.message);
    }
  })
  .catch((err) => {
    console.error('Database startup error:', err.message);
  });

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Rate limiting for auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many login/registration attempts from this IP, please try again after 15 minutes.'
  }
});
app.use('/api/auth', authLimiter);

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/estimates', estimateRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin/email-change', adminEmailRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    organization: 'Morya Security Services',
    platform: 'Morya Security Services - Digital Security & Bandobast Platform',
    timestamp: new Date().toISOString()
  });
});

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route ${req.originalUrl} not found.`
  });
});

// Centralized error handling
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack || err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  const emailStatus = getEmailConfigStatus();
  console.log(`====================================================`);
  console.log(`🚀 Morya Security Services Server running on port ${PORT}`);
  console.log(`🛡️  Organization: Morya Security Services`);
  console.log(`📍 Solapur / Pandharpur / Ropale`);
  if (emailStatus.configured) {
    console.log(`📧 SMTP Email configured (${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587})`);
  } else {
    console.warn(`⚠️  SMTP Email not configured (missing: ${emailStatus.missingFields.join(', ')})`);
  }
  console.log(`====================================================`);
});
