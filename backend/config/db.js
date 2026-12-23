const mongoose = require('mongoose');
const { env } = require('./env');

const connectDB = async (uri = env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI is not configured in environment variables.');
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri, {
    dbName: env.MONGO_DB_NAME,
    autoIndex: !env.isProduction,
    serverSelectionTimeoutMS: 10000,
  });

  if (!env.isTest) {
    console.log(
      `[DB] Connected to MongoDB (${connection.connection.host}/${connection.connection.name})`
    );
  }

  return connection;
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

module.exports = { connectDB, disconnectDB };

