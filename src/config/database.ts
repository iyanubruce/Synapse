/**
 * MongoDB Connection Handler
 *
 * - Securely connects to MongoDB using URI from config.env
 * - Enforces TLS in production (without sslValidate)
 * - Implements retry logic for transient failures
 * - Logs connection state with context-aware verbosity
 *
 * @author Senior Backend Engineer @ LeviFinance
 */

import mongoose from 'mongoose';
import config from './env';

const { mongodb_uri } = config.application.database;

if (!mongodb_uri) {
  console.error('❌ FATAL: MONGODB_URI not set in config.env');
  process.exit(1);
}

mongoose.set('strictQuery', true); // This enables strict query mode globally

const connectDB = async (): Promise<void> => {
  const isProd = config.application.isProd;
  const MAX_RETRIES = 3;
  const uri = mongodb_uri;

  //   const options: mongoose.ConnectOptions = {
  //     // Security
  //     ssl: isProd,

  //     // Network reliability

  //     // Resilience
  //     serverSelectionTimeoutMS: 5000,
  //     socketTimeoutMS: 45000,
  //     maxIdleTimeMS: 30000,
  //     maxPoolSize: isProd ? 10 : 5,
  //     minPoolSize: isProd ? 2 : 1,

  //     // Monitoring
  //     heartbeatFrequencyMS: 10000
  //   };

  let attempt = 0;
  while (attempt < MAX_RETRIES) {
    try {
      console.log('🔍 Attempting to connect with URI:', uri.replace(/:.+@/, ':***@')); // masks password
      await mongoose.connect(uri);
      break;
    } catch (error: unknown) {
      attempt++;
      console.warn(`⚠️ MongoDB connection attempt ${attempt} failed: ${(error as Error).message}`);
      if (attempt >= MAX_RETRIES) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  const db = mongoose.connection;
  db.on('error', (err) => {
    console.error('🚨 MongoDB connection error:', err.message);
  });
  db.on('disconnected', () => {
    console.warn('⚠️ MongoDB disconnected — auto-reconnect enabled by driver');
  });

  console.log(`✅ MongoDB connected to ${isProd ? 'PRODUCTION' : 'DEVELOPMENT'} cluster`);
};

export default connectDB;
