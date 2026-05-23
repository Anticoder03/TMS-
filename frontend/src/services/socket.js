import { io } from 'socket.io-client';

let socket = null;

export const initSocket = (userId) => {
  if (socket?.connected) return socket;

  socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    if (userId) socket.emit('join', userId);
    socket.emit('join:tracking');
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
