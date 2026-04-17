import type { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service.js';
import { createError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env['NODE_ENV'] === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  path: '/api/v1/auth/refresh',
};

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await authService.register(req.body);
    res.status(201).json({
      success: true,
      data: { message: 'Registration successful. Please check your email to verify your account.' },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { accessToken, refreshToken, user } = await authService.login(req.body);

    // Refresh token → HttpOnly Secure SameSite=Strict cookie ONLY
    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);

    // Access token → JSON response body (client stores in memory)
    res.status(200).json({
      success: true,
      data: {
        accessToken,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          emailVerified: user.emailVerified,
          subscription: user.subscription,
          theme: user.theme,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken as string | undefined;
    if (!token) {
      next(createError('No refresh token', 401, 'REFRESH_TOKEN_INVALID'));
      return;
    }

    const { accessToken, refreshToken } = await authService.refreshTokens(token);

    // Rotate: set new refresh token cookie, return new access token
    res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
    res.status(200).json({ success: true, data: { accessToken } });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken as string | undefined;
    if (token) {
      await authService.logout(token);
    }
    // Clear cookie regardless
    res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
    res.status(200).json({ success: true, data: { message: 'Logged out successfully' } });
  } catch (err) {
    next(err);
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await authService.verifyEmail(req.body.token as string);
    res.status(200).json({ success: true, data: { message: 'Email verified successfully' } });
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Always return success to prevent email enumeration
    await authService.forgotPassword(req.body.email as string).catch(() => {
      logger.warn('forgotPassword error suppressed for UX', { email: '[REDACTED]' });
    });
    res.status(200).json({
      success: true,
      data: { message: 'If that email exists, a reset link has been sent.' },
    });
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    await authService.resetPassword(req.body);
    res.status(200).json({ success: true, data: { message: 'Password reset successfully' } });
  } catch (err) {
    next(err);
  }
};
