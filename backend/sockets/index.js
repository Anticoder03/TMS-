import logger from '../utils/logger.js';

export const initSocket = (io) => {
  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('join', (userId) => {
      if (userId) socket.join(`user:${userId}`);
    });

    socket.on('join:tracking', () => {
      socket.join('tracking:live');
    });

    socket.on('join:shipment', (shipmentId) => {
      if (shipmentId) socket.join(`shipment:${shipmentId}`);
    });

    socket.on('disconnect', () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

export const attachIo = (req, res, next) => {
  req.io = req.app.get('io');
  next();
};
