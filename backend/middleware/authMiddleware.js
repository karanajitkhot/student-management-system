const User = require('../models/User');
const { env } = require('../config/env');
const { AppError } = require('../utils/apiResponse');
const { verifyToken, clearAuthCookie } = require('../utils/token');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.COOKIE_NAME];

  if (!token) {
    return next(new AppError('Authentication required. Please sign in.', 401));
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    clearAuthCookie(res);
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Your session has expired. Please sign in again.', 401));
    }
    return next(new AppError('Invalid authentication token. Please sign in again.', 401));
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    clearAuthCookie(res);
    return next(new AppError('User account no longer exists.', 401));
  }

  req.user = user;
  next();
});

module.exports = { protect };

