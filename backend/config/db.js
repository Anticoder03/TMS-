import mongoose from 'mongoose';
import logger from '../utils/logger.js';

const isServerless = Boolean(process.env.VERCEL);

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not defined. Use MongoDB Atlas for Vercel deployment.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (isServerless && cached.conn) {
    return cached.conn;
  }

  if (isServerless && cached.promise) {
    return cached.promise;
  }

  const options = {
    bufferCommands: false,
    maxPoolSize: isServerless ? 1 : 10,
  };

  const connect = mongoose.connect(process.env.MONGODB_URI, options).then((conn) => {
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  });

  if (isServerless) {
    cached.promise = connect;
    cached.conn = await cached.promise;
    return cached.conn;
  }

  try {
    const conn = await connect;
    return conn;
  } catch (error) {
    logger.error(`MongoDB Error: ${error.message}`);
    if (!isServerless) process.exit(1);
    throw error;
  }
};

export default connectDB;
