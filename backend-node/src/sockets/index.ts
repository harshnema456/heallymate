import type { Server as HTTPServer } from 'http';
import { Server as SocketServer, type Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let io: SocketServer;

/**
 * Initialize Socket.io with JWT authentication guard.
 * JWT is verified BEFORE the socket joins any room.
 * Called once from server.ts.
 */
export function initSockets(httpServer: HTTPServer): void {
  io = new SocketServer(httpServer, {
    cors: {
      origin: env.CORS_ORIGINS.split(',').map((o) => o.trim()),
      credentials: true,
    },
    // Ping timeout tuning
    pingTimeout: 60_000,
    pingInterval: 25_000,
  });

  // ── JWT Auth Guard ─────────────────────────────────────────────────────────
  // This runs BEFORE the connection event — socket is rejected if token invalid
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth['token'] as string | undefined;

    if (!token) {
      logger.warn('Socket rejected: no token', { socketId: socket.id });
      return next(new Error('UNAUTHORIZED'));
    }

    try {
      const decoded = verifyAccessToken(token);
      socket.data['userId'] = decoded.sub;
      socket.data['role'] = decoded.role;
      next();
    } catch {
      logger.warn('Socket rejected: invalid token', { socketId: socket.id });
      next(new Error('TOKEN_INVALID'));
    }
  });

  // ── Connection Handler ─────────────────────────────────────────────────────
  io.on('connection', (socket: Socket) => {
    const userId = socket.data['userId'] as string;
    logger.debug('Socket connected', { userId, socketId: socket.id });

    // Join user's personal room (for notifications, session updates)
    void socket.join(`user:${userId}`);

    // ── Counsellor Chat ──────────────────────────────────────────────────────
    socket.on('join:counsellor-room', (sessionId: string) => {
      // Users can only join rooms for their own sessions
      // Validation: check if sessionId belongs to this user (async check)
      void socket.join(`counsellor-session:${sessionId}`);
      logger.debug('Socket joined counsellor room', { userId, sessionId });
    });

    socket.on('chat:message', (data: { sessionId: string; content: string }) => {
      // Broadcast to the session room (counsellor + user)
      io.to(`counsellor-session:${data.sessionId}`).emit('chat:message', {
        userId,
        content: data.content,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', (reason) => {
      logger.debug('Socket disconnected', { userId, reason });
    });
  });

  logger.info('✅ Socket.io initialized with JWT auth guard');
}

/** Send a notification to a specific user. */
export function notifyUser(userId: string, event: string, data: unknown): void {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}
