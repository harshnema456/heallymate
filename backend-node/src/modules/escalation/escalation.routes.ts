import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { roleGuard } from '../../middleware/roleGuard.js';
import { validate } from '../../middleware/validate.js';
import { triggerEscalationSchema } from './escalation.schema.js';
import * as escalationController from './escalation.controller.js';

export const escalationRouter = Router();

// All routes require authentication
escalationRouter.use(requireAuth);

// ── User routes ───────────────────────────────────────────────────────────────
/** POST   /api/v1/escalation         — Log an escalation event (from chat/journal) */
escalationRouter.post(
  '/',
  validate(triggerEscalationSchema),
  escalationController.trigger,
);

/** GET    /api/v1/escalation/me      — User's own escalation history */
escalationRouter.get('/me', escalationController.getMyLogs);

/** PATCH  /api/v1/escalation/:id/dismiss — Dismiss an alert */
escalationRouter.patch('/:id/dismiss', escalationController.dismiss);

// ── Admin routes ──────────────────────────────────────────────────────────────
/** GET    /api/v1/escalation/logs    — Admin: anonymized all-user logs */
escalationRouter.get('/logs', roleGuard('admin'), escalationController.getLogs);
