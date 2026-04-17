import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';
import { logger } from '../utils/logger.js';

/**
 * JWT Authentication middleware.
 * Verifies Bearer token from Authorization header.
 * Attaches decoded user payload to req.user on success.
 *
 * Used on all protected routes.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'No access token provided',
      },
    });
    return;
  }

  const token = authHeader.slice(7); // Remove "Bearer " prefix

  try {
    const decoded = verifyAccessToken(token);
    req.user = {
      _id: decoded.sub,
      role: decoded.role,
    };
    next();
  } catch (err) {
    const isExpired = (err as Error).name === 'TokenExpiredError';
    logger.debug('Token verification failed', { error: (err as Error).message });

    res.status(401).json({
      success: false,
      error: {
        code: isExpired ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID',
        message: isExpired ? 'Access token expired' : 'Invalid access token',
      },
    });
  }
}
