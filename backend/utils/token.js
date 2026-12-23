const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

const signToken = (userId) => {
  return jwt.sign({ id: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

const verifyToken = (token) => {
  return jwt.verify(token, env.JWT_SECRET);
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
});

const getClearCookieOptions = () => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: env.COOKIE_SAME_SITE,
  path: '/',
});

const setAuthCookie = (res, userId) => {
  const token = signToken(userId);
  res.cookie(env.COOKIE_NAME, token, getCookieOptions());
  return token;
};

const clearAuthCookie = (res) => {
  res.clearCookie(env.COOKIE_NAME, getClearCookieOptions());
};

module.exports = {
  signToken,
  verifyToken,
  setAuthCookie,
  clearAuthCookie,
  getCookieOptions,
};

