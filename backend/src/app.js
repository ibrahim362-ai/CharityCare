require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const { errorHandler, notFound } = require('./middlewares/errorHandler');
const { apiLimiter } = require('./middlewares/rateLimiter');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const childrenRoutes = require('./routes/childrenRoutes');
const donationRoutes = require('./routes/donationRoutes');
const contentRoutes = require('./routes/contentRoutes');
const reportRoutes = require('./routes/reportRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const dailyReportRoutes = require('./routes/dailyReportRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const caregiverRoutes = require('./routes/caregiverRoutes');
const adopterRoutes = require('./routes/adopterRoutes');
const donorRoutes = require('./routes/donorRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const stockTransferRoutes = require('./routes/stockTransferRoutes');
const consumptionRoutes = require('./routes/consumptionRoutes');
const sponsorshipRoutes = require('./routes/sponsorshipRoutes');
const fosterRequestRoutes = require('./routes/fosterRequestRoutes');
const staffRoutes = require('./routes/staffRoutes');
const staffAuthRoutes = require('./routes/staffAuthRoutes');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body parsing middleware
app.use('/api/donations/webhook/stripe', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Rate limiting (commented out for development)
// app.use('/api', apiLimiter);
console.log('⚠️  Rate limiting disabled for development');

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'CharityCare API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// API routes
const API_VERSION = process.env.API_VERSION || 'v1';
app.use(`/api/${API_VERSION}/auth`, authRoutes);
app.use(`/api/${API_VERSION}/users`, userRoutes);
app.use(`/api/${API_VERSION}/children`, childrenRoutes);
app.use(`/api/${API_VERSION}/donations`, donationRoutes);
app.use(`/api/${API_VERSION}/content`, contentRoutes);
app.use(`/api/${API_VERSION}/reports`, reportRoutes);
app.use(`/api/${API_VERSION}/notifications`, notificationRoutes);
app.use(`/api/${API_VERSION}/daily-reports`, dailyReportRoutes);
app.use(`/api/${API_VERSION}/attendance`, attendanceRoutes);
app.use(`/api/${API_VERSION}/caregivers`, caregiverRoutes);
app.use(`/api/${API_VERSION}/adopters`, adopterRoutes);
app.use(`/api/${API_VERSION}/donors`, donorRoutes);
app.use(`/api/${API_VERSION}/inventory`, inventoryRoutes);
app.use(`/api/${API_VERSION}/stock-transfer`, stockTransferRoutes);
app.use(`/api/${API_VERSION}/consumption`, consumptionRoutes);
app.use(`/api/${API_VERSION}/sponsorships`, sponsorshipRoutes);
app.use(`/api/${API_VERSION}/foster-requests`, fosterRequestRoutes);
app.use(`/api/${API_VERSION}/admin/staff`, staffRoutes);
app.use(`/api/${API_VERSION}/staff`, staffAuthRoutes);


// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
    ╔═══════════════════════════════════════╗
    ║   CharityCare Backend Server          ║
    ║   Environment: ${process.env.NODE_ENV?.padEnd(23) || 'development'.padEnd(23)}║
    ║   Port: ${PORT.toString().padEnd(30)}║
    ║   API Version: ${API_VERSION.padEnd(23)}║
    ╚═══════════════════════════════════════╝
  `);
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api/${API_VERSION}`);
  console.log(`💚 Health Check: http://localhost:${PORT}/health`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err);
  process.exit(1);
});

module.exports = app;
