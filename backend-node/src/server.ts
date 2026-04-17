import http from 'http';
import { app } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { initSockets } from './sockets/index.js';
import { startCronJobs } from './services/cron.service.js';

async function bootstrap(): Promise<void> {
  // 1. Connect to database (exits process on failure)
  await connectDB();

  // 2. Create HTTP server (needed for Socket.io)
  const server = http.createServer(app);

  // 3. Initialize Socket.io with JWT auth guard
  initSockets(server);

  // 4. Start background cron jobs
  startCronJobs();

  // 5. Start listening
  server.listen(env.PORT, () => {
    logger.info(`🚀 HealyMate API running`, {
      port: env.PORT,
      env: env.NODE_ENV,
      url: `http://localhost:${env.PORT}`,
    });
  });

  // ── Graceful Shutdown ──────────────────────────────────────────────────────
  const shutdown = (signal: string) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(async () => {
      const { disconnectDB } = await import('./config/db.js');
      await disconnectDB();
      logger.info('Server closed');
      process.exit(0);
    });

    // Force close after 10s if graceful shutdown hangs
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection', { reason });
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
    process.exit(1);
  });
}

bootstrap();
