const User = require('../models/User');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { setAuthCookie, clearAuthCookie } = require('../utils/token');
const asyncHandler = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError('An account with this email address already exists.', 409));
  }

  const user = await User.create({ name, email, password });
  setAuthCookie(res, user._id.toString());

  return sendSuccess(res, 201, 'Account created successfully.', {
    user: user.toJSON(),
  });
});

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    return next(new AppError('Invalid email or password.', 401));
  }

  setAuthCookie(res, user._id.toString());

  return sendSuccess(res, 200, 'Signed in successfully.', {
    user: user.toJSON(),
  });
});

const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return sendSuccess(res, 200, 'Signed out successfully.');
});

const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Authenticated user retrieved.', {
    user: req.user.toJSON(),
  });
});

module.exports = { register, login, logout, getMe };

