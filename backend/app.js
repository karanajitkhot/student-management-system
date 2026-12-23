const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const { env } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimitMiddleware');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');
const { AppError } = require('./utils/apiResponse');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Trust proxy when running behind a reverse proxy in production
if (env.isProduction) {
  app.set('trust proxy', 1);
}

// Security headers
app.use(helmet());

// Credentialed CORS for exact frontend origin(s)
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (env.ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(new AppError('Origin not allowed by CORS policy.', 403));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parsers
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());

// Health check (before rate limit)
app.get('/api/health', (_req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = dbStates[mongoose.connection.readyState] || 'unknown';

  res.status(200).json({
    success: true,
    message: 'Student Management System API is running.',
    data: {
      status: 'ok',
      database: dbStatus,
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

// Rate limit API routes
app.use('/api', apiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 & centralized error handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

