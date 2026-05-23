import http from 'http';
import { Server } from 'socket.io';
import { app, isVercel } from './app.js';
import { initSocket } from './sockets/index.js';
import { initCronJobs } from './cron/index.js';
import { getAllowedOrigins } from './config/cors.js';
import logger from './utils/logger.js';

if (isVercel) {
  logger.warn('Use "npm run dev" locally. On Vercel, the API runs via api/index.js (serverless).');
} else {
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  app.set('io', io);
  initSocket(io);
  initCronJobs(io);

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => logger.info(`TMS Server running on port ${PORT}`));
}

export default app;
