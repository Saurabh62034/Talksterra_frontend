import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const getSocket = (token?: string, guestId?: string): Socket => {
  if (socket?.connected) {
    return socket;
  }

  const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

  socket = io(wsUrl, {
    auth: {
      token,
      guestId,
    },
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('✅ Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('🔌 Socket disconnected');
  });

  socket.on('error', (error) => {
    console.error('❌ Socket error:', error);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};



