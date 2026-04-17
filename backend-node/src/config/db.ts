import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

/**
 * Connect to MongoDB Atlas.
 * Called once during server startup (server.ts).
 */
export async function connectDB(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      // Mongoose 9 handles connection pooling internally
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    logger.info('✅ MongoDB connected', { uri: env.MONGODB_URI.replace(/:\/\/.*@/, '://***@') });
  } catch (error) {
    logger.error('❌ MongoDB connection failed', { error });
    process.exit(1);
  }
}

/**
 * Gracefully disconnect from MongoDB.
 * Called on SIGTERM/SIGINT.
 */
export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  logger.info('MongoDB disconnected');
}

/**
 * Check if DB is currently connected.
 * Used by the /ready health check endpoint.
 */
export function isDBConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
