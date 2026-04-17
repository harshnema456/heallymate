import type { Request, Response, NextFunction } from 'express';
import * as copingService from './coping.service.js';

export const getRecommended = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exercises = await copingService.getRecommended(req.user!._id);
    res.status(200).json({ success: true, data: exercises });
  } catch (err) { next(err); }
};

export const listExercises = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await copingService.listExercises(req.query as Record<string, string> as never);
    res.status(200).json({ success: true, data: result.exercises, pagination: result.pagination });
  } catch (err) { next(err); }
};

export const markComplete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const progress = await copingService.markComplete(req.user!._id, req.params['id'] as string);
    res.status(200).json({ success: true, data: progress });
  } catch (err) { next(err); }
};

export const toggleFavourite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await copingService.toggleFavourite(req.user!._id, req.params['id'] as string);
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
};
