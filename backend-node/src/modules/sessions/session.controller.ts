import type { Request, Response, NextFunction } from 'express';
import * as sessionService from './session.service.js';

export const create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await sessionService.createSession(req.user!._id, req.body);
    res.status(201).json({ success: true, data: session });
  } catch (err) { next(err); }
};

export const list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query['page'] as string ?? '1', 10);
    const limit = parseInt(req.query['limit'] as string ?? '20', 10);
    const result = await sessionService.listSessions(req.user!._id, page, limit);
    res.status(200).json({ success: true, data: result.sessions, pagination: result.pagination });
  } catch (err) { next(err); }
};

export const getOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await sessionService.getSession(req.user!._id, req.params['id'] as string);
    res.status(200).json({ success: true, data: session });
  } catch (err) { next(err); }
};

export const addMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await sessionService.addMessage(req.user!._id, req.params['id'] as string, req.body);
    res.status(200).json({ success: true, data: session });
  } catch (err) { next(err); }
};
