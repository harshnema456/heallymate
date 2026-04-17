import type { Request, Response, NextFunction } from 'express';
import * as userService from './user.service.js';

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await userService.getById(req.user!._id);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

export const updateMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await userService.update(req.user!._id, req.body);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

export const exportData = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const exportedData = await userService.exportUserData(req.user!._id);
    res.status(200).json({ success: true, data: exportedData });
  } catch (err) {
    next(err);
  }
};

export const deleteAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await userService.softDeleteUser(req.user!._id);
    res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
    res.status(200).json({
      success: true,
      data: { message: 'Account scheduled for deletion. You have 30 days to recover it.' },
    });
  } catch (err) {
    next(err);
  }
};

export const getStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const stats = await userService.getUserStats(req.user!._id);
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};
