import type { Request, Response, NextFunction } from 'express';
import * as escalationService from './escalation.service.js';
import { validate } from '../../middleware/validate.js';
import { triggerEscalationSchema } from './escalation.schema.js';

/** POST /api/v1/escalation — User reports/triggers an escalation event */
export const trigger = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const log = await escalationService.triggerEscalation(req.user!._id, req.body);
    res.status(201).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/v1/escalation/:id/dismiss — User dismisses their own escalation alert */
export const dismiss = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const log = await escalationService.dismissEscalation(
      req.params['id'] as string,
      req.user!._id,
    );
    res.status(200).json({ success: true, data: log });
  } catch (err) {
    next(err);
  }
};

/** GET /api/v1/escalation/me — User gets their own escalation history */
export const getMyLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query['page'] as string ?? '1', 10));
    const limit = Math.min(50, parseInt(req.query['limit'] as string ?? '20', 10));
    const result = await escalationService.getUserEscalations(req.user!._id, page, limit);
    res.status(200).json({ success: true, data: result.logs, pagination: result.pagination });
  } catch (err) {
    next(err);
  }
};

/** GET /api/v1/escalation/logs — Admin: anonymized all-user escalation logs */
export const getLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query['page'] as string ?? '1', 10));
    const limit = Math.min(100, parseInt(req.query['limit'] as string ?? '20', 10));
    const result = await escalationService.getAllEscalations(page, limit);
    res.status(200).json({ success: true, data: result.logs, pagination: result.pagination });
  } catch (err) {
    next(err);
  }
};
