import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import connectDB from './config/db.js';
import { connectRedis } from './config/redis.js';
import { corsOptions } from './config/cors.js';
import routes from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';
import { attachIo } from './sockets/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isVercel = Boolean(process.env.VERCEL);

const uploadsDir = isVercel
  ? path.join('/tmp', 'tms-uploads')
  : path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const app = express();

// Connect MongoDB before each request on serverless (cached after first call)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

if (!isVercel) {
  connectRedis();
}

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(hpp());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: 'Too many requests' },
});
app.use('/api', limiter);

app.use('/uploads', express.static(uploadsDir));
app.use(attachIo);
app.use('/api', routes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Manufacturing TMS API',
    docs: '/api/health',
  });
});

app.use(errorHandler);

export { app, uploadsDir, isVercel };
