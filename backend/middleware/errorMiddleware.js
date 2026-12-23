const { AppError, sendError } = require('../utils/apiResponse');
const { env } = require('../config/env');

const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier format.';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed.';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const keyFields = Object.keys(err.keyPattern || err.keyValue || {});
    if (keyFields.includes('email')) {
      message = 'An account with this email address already exists.';
    } else if (keyFields.includes('rollNumber')) {
      message = 'A student with this roll number already exists in your records.';
    } else {
      message = 'A record with the provided unique value already exists.';
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token. Please sign in again.';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Your session has expired. Please sign in again.';
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  }

  // Mask unexpected internal errors from client
  if (statusCode >= 500 && !err.isOperational) {
    message = 'An unexpected server error occurred. Please try again later.';
  }

  if (!env.isTest && statusCode >= 500) {
    console.error('[ERROR]', err.message);
  }

  return sendError(res, statusCode, message, errors);
};

module.exports = { notFoundHandler, errorHandler };

