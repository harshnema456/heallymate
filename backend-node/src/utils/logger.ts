import { env } from '../config/env.js';
import winston from 'winston';

/**
 * Winston structured logger.
 * Production: JSON with PII-redaction.
 * Development: colorized + human-readable.
 *
 * NEVER log: passwords, tokens, API keys, full card numbers, or unmasked PII.
 */
export const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  format:
    env.NODE_ENV === 'production'
      ? winston.format.combine(
          winston.format.timestamp(),
          winston.format.errors({ stack: true }),
          // Redact sensitive fields before logging
          winston.format((info) => {
            const sensitiveKeys = [
              'password', 'passwordHash', 'token', 'accessToken',
              'refreshToken', 'apiKey', 'secret', 'authorization',
              'cookie', 'encryptedContent', 'iv',
            ];
            const redact = (obj: Record<string, unknown>): Record<string, unknown> => {
              const out = { ...obj };
              for (const key of Object.keys(out)) {
                if (sensitiveKeys.some((s) => key.toLowerCase().includes(s))) {
                  out[key] = '[REDACTED]';
                } else if (typeof out[key] === 'object' && out[key] !== null) {
                  out[key] = redact(out[key] as Record<string, unknown>);
                }
              }
              return out;
            };
            return redact(info as Record<string, unknown>) as winston.Logform.TransformableInfo;
          })(),
          winston.format.json(),
        )
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.timestamp({ format: 'HH:mm:ss' }),
          winston.format.printf(({ timestamp, level, message, ...meta }) => {
            const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
            return `${timestamp} [${level}]: ${message}${metaStr}`;
          }),
        ),
  transports: [new winston.transports.Console()],
});
