const dotenv = require('dotenv');

dotenv.config();

const parseOrigins = (value) => {
  if (!value) return ['http://localhost:5173'];
  return value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
};

const isProduction = process.env.NODE_ENV === 'production';
const cookieSameSite = process.env.COOKIE_SAME_SITE || (isProduction ? 'none' : 'lax');
const cookieSecure =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === 'true'
    : isProduction || cookieSameSite === 'none';

const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  isProduction,
  isTest: process.env.NODE_ENV === 'test',
  MONGO_URI: process.env.MONGO_URI || '',
  MONGO_DB_NAME: process.env.MONGO_DB_NAME || 'studentDB',
  JWT_SECRET: process.env.JWT_SECRET || '',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  COOKIE_NAME: process.env.COOKIE_NAME || 'sms_token',
  COOKIE_SAME_SITE: cookieSameSite,
  COOKIE_SECURE: cookieSecure,
  CLIENT_URL: (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  ALLOWED_ORIGINS: parseOrigins(process.env.CLIENT_URL),
};

const validateEnv = () => {
  const missing = [];
  if (!env.MONGO_URI) missing.push('MONGO_URI');
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 16) {
    missing.push('JWT_SECRET (minimum 16 characters)');
  }

  if (missing.length > 0 && !env.isTest) {
    throw new Error(
      `Missing or invalid environment variables: ${missing.join(', ')}. Check your backend/.env file.`
    );
  }
};

module.exports = { env, validateEnv };

