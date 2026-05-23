import { io } from 'socket.io-client';

let socket = null;

/** Socket.io is disabled on Vercel (serverless). Set VITE_ENABLE_SOCKET=true only for local dev with backend. */
export const isSocketEnabled = () =>
  import.meta.env.VITE_ENABLE_SOCKET === 'true' && Boolean(import.meta.env.VITE_SOCKET_URL);

export const initSocket = (userId) => {
  if (!isSocketEnabled()) return null;
  if (socket?.connected) return socket;

  socket = io(import.meta.env.VITE_SOCKET_URL, {
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    if (userId) socket.emit('join', userId);
    socket.emit('join:tracking');
  });

  return socket;
};

export const getSocket = () => (isSocketEnabled() ? socket : null);

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
