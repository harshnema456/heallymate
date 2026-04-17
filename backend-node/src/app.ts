import * as Sentry from '@sentry/node';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import type { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

import { env } from './config/env.js';
import { isDBConnected } from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { logger } from './utils/logger.js';

// Route imports
import { authRouter } from './modules/auth/auth.routes.js';
import { usersRouter } from './modules/users/user.routes.js';
import { journalsRouter } from './modules/journals/journal.routes.js';
import { sessionsRouter } from './modules/sessions/session.routes.js';
import { copingRouter } from './modules/coping/coping.routes.js';
import { counsellorsRouter } from './modules/counsellors/counsellor.routes.js';
import { escalationRouter } from './modules/escalation/escalation.routes.js';

// ── Sentry Initialization (v8 API) ──────────────────────────────────────────
if (env.SENTRY_DSN) {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
    beforeSend(event) {
      if (event.request?.headers) {
        delete event.request.headers['authorization'];
        delete event.request.headers['cookie'];
      }
      return event;
    },
  });
}

export const app = express();

// ── 1. Sentry auto-instruments via init() in v8 — no separate requestHandler needed ──

// ── 2. Root & Health & Readiness (before rate limiters — no auth, no throttle) ─────
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    name: 'HealyMate API',
    version: '1.0.0',
    docs: '/api/v1',
    health: '/health',
    ready: '/ready',
  });
});

app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, status: 'ok' });
});

app.get('/ready', (_req, res) => {
  const dbOk = isDBConnected();
  if (!dbOk) {
    res.status(503).json({ success: false, status: 'unavailable', db: 'disconnected' });
    return;
  }
  res.status(200).json({ success: true, status: 'ok', db: 'connected' });
});

// ── 3. Security Headers ──────────────────────────────────────────────────────
app.use(helmet());

// ── 4. CORS — explicit origin list, never '*' with credentials ───────────────
const corsOrigins = env.CORS_ORIGINS.split(',').map((o) => o.trim());
app.use(
  cors({
    origin: corsOrigins,
    credentials: true, // Allow HttpOnly cookies
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// ── 5. Body Parsing ──────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' })); // Prevent payload size attacks
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// ── 6. NoSQL Injection Prevention (Express-5-compatible) ───────────────────
// express-mongo-sanitize v2 tries to set req.query which is getter-only in
// Express 5 — so we use a custom recursive sanitizer instead.
const stripMongoOperators = (obj: unknown): unknown => {
  if (Array.isArray(obj)) return obj.map(stripMongoOperators);
  if (obj && typeof obj === 'object') {
    for (const key of Object.keys(obj as Record<string, unknown>)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete (obj as Record<string, unknown>)[key];
      } else {
        (obj as Record<string, unknown>)[key] = stripMongoOperators(
          (obj as Record<string, unknown>)[key],
        );
      }
    }
  }
  return obj;
};
app.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.body) stripMongoOperators(req.body);
  if (req.params) stripMongoOperators(req.params);
  next();
});

// ── 7. HTTP Request Logging (dev only) ───────────────────────────────────────
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── 8. Global Rate Limit (100 req/min per IP) ────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 60_000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests, please try again later' },
  },
});
app.use('/api', globalLimiter);

// ── 9. Strict Auth Rate Limit (10 req/min, skip successful) ─────────────────
const authLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  skipSuccessfulRequests: true, // Only count failures
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many auth attempts, please wait' },
  },
});
app.use('/api/v1/auth', authLimiter);

// ── 10. API Routes ────────────────────────────────────────────────────────────
const apiRouter = express.Router();
apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/journals', journalsRouter);
apiRouter.use('/sessions', sessionsRouter);
apiRouter.use('/coping', copingRouter);
apiRouter.use('/counsellors', counsellorsRouter);
apiRouter.use('/escalation', escalationRouter);

app.use('/api/v1', apiRouter);

// ── 11. 404 Handler ───────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Route not found' },
  });
});

// ── 12. Sentry Error Handler (v8 API) ───────────────────────────────────────
if (env.SENTRY_DSN) {
  Sentry.setupExpressErrorHandler(app);
}

// ── 13. Central Error Handler (always last) ──────────────────────────────────
app.use(errorHandler);

logger.info('Express app configured', { corsOrigins, nodeEnv: env.NODE_ENV });
