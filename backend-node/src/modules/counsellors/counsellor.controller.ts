import type { Request, Response, NextFunction } from 'express';
import * as counsellorService from './counsellor.service.js';

export const listCounsellors = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await counsellorService.listCounsellors(req.query as never);
    res.status(200).json({ success: true, data: result.counsellors, pagination: result.pagination });
  } catch (err) { next(err); }
};

export const getCounsellor = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const counsellor = await counsellorService.getCounsellor(req.params['id'] as string);
    res.status(200).json({ success: true, data: counsellor });
  } catch (err) { next(err); }
};

export const bookSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await counsellorService.bookSession(req.user!._id, req.body);
    res.status(201).json({ success: true, data: session });
  } catch (err) { next(err); }
};

export const cancelSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await counsellorService.cancelSession(req.user!._id, req.params['id'] as string);
    res.status(200).json({ success: true, data: session });
  } catch (err) { next(err); }
};

export const reviewSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const session = await counsellorService.reviewSession(req.user!._id, req.params['id'] as string, req.body);
    res.status(200).json({ success: true, data: session });
  } catch (err) { next(err); }
};

export const getUserSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query['page'] as string ?? '1', 10);
    const limit = parseInt(req.query['limit'] as string ?? '20', 10);
    const result = await counsellorService.getUserSessions(req.user!._id, page, limit);
    res.status(200).json({ success: true, data: result.sessions, pagination: result.pagination });
  } catch (err) { next(err); }
};
