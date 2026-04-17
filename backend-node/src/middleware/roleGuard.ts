import type { Request, Response, NextFunction } from 'express';

type Role = 'user' | 'counsellor' | 'admin';

/**
 * Role-based access control middleware factory.
 * Checks req.user.role against the list of allowed roles.
 * Must be used AFTER requireAuth middleware.
 *
 * @example
 * router.get('/admin/logs', requireAuth, roleGuard('admin'), escalationController.getLogs);
 */
export function roleGuard(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
        },
      });
      return;
    }

    next();
  };
}
