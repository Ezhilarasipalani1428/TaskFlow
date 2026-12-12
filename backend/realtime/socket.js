import { Server } from 'socket.io';
import { verifyToken } from '../utils/jwt.js';

let io = null;

/** Attach Socket.IO to the HTTP server. Each socket joins a private user room. */
export function initSocket(httpServer, clientUrl) {
  io = new Server(httpServer, {
    cors: {
      origin: clientUrl.split(',').map((origin) => origin.trim()),
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('unauthorized'));
      const payload = verifyToken(token);
      socket.data.userId = Number(payload.sub);
      return next();
    } catch (error) {
      return next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.userId}`);
    socket.emit('connected', { ok: true });
  });

  return io;
}

/** Send an event to every open tab of one user. No-op when sockets are off. */
export function emitToUser(userId, event, payload) {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, payload);
}

export const getIo = () => io;
