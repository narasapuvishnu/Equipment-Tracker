import { Server } from 'socket.io';
import env from '../config/env.js';
import User from '../models/User.js';
import { extractBearerToken, verifyToken } from '../middleware/auth.js';

let ioInstance = null;

export function initSocketIO(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigins,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  // Validate JWT on every Socket.IO connection
  io.use(async (socket, next) => {
    try {
      const authToken =
        socket.handshake.auth?.token ||
        extractBearerToken(socket.handshake.headers?.authorization);

      if (!authToken) {
        return next(new Error('Authentication required for real-time connection.'));
      }

      const decoded = verifyToken(authToken);
      const user = await User.findById(decoded.sub).select('name email role').lean();

      if (!user) {
        return next(new Error('User associated with token not found.'));
      }

      socket.data.user = user;
      return next();
    } catch (err) {
      return next(new Error(err.message || 'Invalid authentication token.'));
    }
  });

  io.on('connection', (socket) => {
    const userEmail = socket.data.user?.email || 'unknown';
    if (env.nodeEnv !== 'test') {
      console.log(`[Socket.IO] Client connected: ${socket.id} (${userEmail})`);
    }

    socket.on('disconnect', (reason) => {
      if (env.nodeEnv !== 'test') {
        console.log(`[Socket.IO] Client disconnected: ${socket.id} (${reason})`);
      }
    });
  });

  ioInstance = io;
  return io;
}

export function getIO() {
  return ioInstance;
}

export function emitEquipmentEvent(eventName, payload) {
  if (!ioInstance) return;
  ioInstance.emit(eventName, payload);
}

export function closeSocketIO() {
  return new Promise((resolve) => {
    if (!ioInstance) return resolve();
    const instance = ioInstance;
    ioInstance = null;
    instance.close(() => resolve());
  });
}
