import serverless from 'serverless-http';
import { app } from '../backend/app.js';

/**
 * Vercel serverless entry — all /api/* and /uploads/* requests route here.
 * Socket.io and cron jobs are disabled on Vercel (use local server for those).
 */
export default serverless(app, {
  binary: ['image/*', 'application/pdf', 'multipart/form-data'],
});
