import type { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger.js';

interface AppError extends Error {
  statusCode?: number;
  code?: string;
  fields?: Record<string, string[]>;
}

/**
 * Central error handler — MUST be the last middleware registered in app.ts.
 * Converts all thrown errors to the standard API error shape:
 * { success: false, error: { code, message, fields? } }
 *
 * Never leaks stack traces in production.
 */
export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  const statusCode = err.statusCode ?? 500;
  const code = err.code ?? 'INTERNAL_ERROR';
  const message =
    statusCode === 500
      ? 'An unexpected error occurred'
      : err.message || 'An error occurred';

  // Only log the full error server-side
  if (statusCode >= 500) {
    logger.error('Unhandled error', {
      code,
      message: err.message,
      stack: err.stack,
    });
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(err.fields ? { fields: err.fields } : {}),
    },
  });
}

/**
 * Helper to create a standardized AppError.
 * Use in service/controller layers instead of raw Error.
 */
export function createError(
  message: string,
  statusCode: number,
  code: string,
  fields?: Record<string, string[]>,
): AppError {
  const err: AppError = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  if (fields) err.fields = fields;
  return err;
}
