import type { Request, Response, NextFunction } from 'express';
import * as journalService from './journal.service.js';

export const createEntry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const entry = await journalService.create(req.user!._id, req.body);
    res.status(201).json({ success: true, data: entry });
  } catch (err) { next(err); }
};

export const listEntries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await journalService.list(req.user!._id, req.query as Record<string, string>);
    res.status(200).json({ success: true, data: result.entries, pagination: result.pagination });
  } catch (err) { next(err); }
};

export const getEntry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const entry = await journalService.getById(req.user!._id, req.params['id'] as string);
    res.status(200).json({ success: true, data: entry });
  } catch (err) { next(err); }
};

export const updateEntry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const entry = await journalService.update(req.user!._id, req.params['id'] as string, req.body);
    res.status(200).json({ success: true, data: entry });
  } catch (err) { next(err); }
};

export const deleteEntry = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await journalService.softDelete(req.user!._id, req.params['id'] as string);
    res.status(200).json({ success: true, data: { message: 'Journal entry deleted' } });
  } catch (err) { next(err); }
};

export const exportEntries = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = await journalService.exportAll(req.user!._id);
    res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
};
