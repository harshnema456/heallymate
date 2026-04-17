import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema, ZodError } from 'zod';

type ValidateTarget = 'body' | 'query' | 'params';

/**
 * Zod validation middleware factory.
 * Returns a middleware that validates the specified part of the request.
 * On failure, returns standardized 400 VALIDATION_ERROR with field-level errors.
 *
 * @example
 * router.post('/login', validate(loginSchema, 'body'), authController.login);
 */
export function validate(schema: ZodSchema, target: ValidateTarget = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const zodError = result.error as ZodError;
      const fields: Record<string, string[]> = {};

      for (const issue of zodError.issues) {
        const key = issue.path.join('.') || '_root';
        if (!fields[key]) fields[key] = [];
        fields[key]!.push(issue.message);
      }

      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          fields,
        },
      });
      return;
    }

    // Replace the request data with the parsed (coerced/sanitized) data
    if (target === 'query') {
      Object.defineProperty(req, 'query', {
        value: result.data,
        configurable: true,
        enumerable: true,
        writable: true,
      });
    } else {
      req[target] = result.data;
    }
    next();
  };
}
