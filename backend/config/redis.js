import { createClient } from 'redis';
import logger from '../utils/logger.js';

let redisClient = null;

export const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    logger.warn('Redis URL not configured — caching disabled');
    return null;
  }
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL,
      socket: { connectTimeout: 3000, reconnectStrategy: false },
    });
    redisClient.on('error', (err) => logger.error(`Redis Error: ${err.message}`));
    await Promise.race([
      redisClient.connect(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Redis connection timeout')), 3000)),
    ]);
    logger.info('Redis Connected');
    return redisClient;
  } catch (error) {
    logger.warn(`Redis unavailable: ${error.message}`);
    redisClient = null;
    return null;
  }
};

export const getRedis = () => redisClient;

export const cacheGet = async (key) => {
  if (!redisClient?.isOpen) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

export const cacheSet = async (key, value, ttl = 300) => {
  if (!redisClient?.isOpen) return;
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
  } catch {
    /* ignore */
  }
};

export const cacheDel = async (pattern) => {
  if (!redisClient?.isOpen) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length) await redisClient.del(keys);
  } catch {
    /* ignore */
  }
};
