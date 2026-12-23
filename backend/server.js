const { env, validateEnv } = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const User = require('./models/User');
const Student = require('./models/Student');
const app = require('./app');

let server;

const startServer = async () => {
  try {
    validateEnv();
    await connectDB();
    await Promise.all([User.createIndexes(), Student.createIndexes()]);

    server = app.listen(env.PORT, () => {
      console.log(
        `[SERVER] Student Management System API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
      );
      console.log(`[CORS]   Allowed origin(s): ${env.ALLOWED_ORIGINS.join(', ')}`);
    });
  } catch (err) {
    console.error('[FATAL] Failed to start server:', err.message);
    process.exit(1);
  }
};

const gracefulShutdown = async (signal) => {
  console.log(`\n[SERVER] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      console.log('[SERVER] Shutdown complete.');
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

startServer();

