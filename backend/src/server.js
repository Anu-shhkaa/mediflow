const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

// Import configurations (fixed paths)
const config = require('./config');
const logger = require('./utils/logger');
const connectDB = require('./config/database');

// Import routes (fixed paths)
const authRoutes = require('./routes/auth');
const prescriptionRoutes = require('./routes/prescriptions');
const medicationRoutes = require('./routes/medications');
const aiRoutes = require('./routes/ai');
const reminderRoutes = require('./routes/reminders');

// Create Express app
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://*.googleapis.com"]
    }
  }
}));

app.use(compression());
app.use(cors({
  origin: config.app.env === 'development' 
    ? ['http://localhost:19006', 'http://localhost:3000', 'exp://localhost:19000']
    : ['https://your-domain.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('combined', { stream: logger.stream }));

// Request logging
app.use(logger.requestLogger);

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/prescriptions', prescriptionRoutes);
app.use('/api/v1/medications', medicationRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/reminders', reminderRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'MediFlow API',
    version: '1.0.0',
    environment: config.app.env,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: 'connected',
    memory: {
      rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
      heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
      external: `${Math.round(process.memoryUsage().external / 1024 / 1024)}MB`
    }
  });
});

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    requestedUrl: req.originalUrl,
    availableEndpoints: ['/api/v1/docs', '/health']
  });
});

// Error handling middleware
app.use(logger.errorLogger);
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  const stack = config.app.env === 'development' ? err.stack : undefined;

  res.status(statusCode).json({
    success: false,
    error: message,
    stack,
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
const gracefulShutdown = () => {
  logger.info('Received shutdown signal. Closing server gracefully...');
  
  server.close(() => {
    logger.info('HTTP server closed.');
    const mongoose = require('mongoose');
    mongoose.connection.close(false, () => {
      logger.info('Database connection closed.');
      process.exit(0);
    });
  });

  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const PORT = config.app.port || 3000;
const server = app.listen(PORT, () => {
  logger.info(`🚀 MediFlow Server running on port ${PORT}`);
  logger.info(`📊 Environment: ${config.app.env}`);
  logger.info(`🔗 Base URL: ${config.app.baseUrl}`);
  logger.info(`📁 Upload directory: ${path.join(__dirname, 'uploads')}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = app;
