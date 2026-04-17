import crypto from 'crypto';

/**
 * Timing-safe string comparison.
 * Prevents timing attacks on token/hash comparisons.
 * ALWAYS use this instead of === for any security-sensitive string comparison.
 *
 * @param a - First string
 * @param b - Second string (must be same length for comparison to work correctly)
 * @returns true if equal, false otherwise
 */
export function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  } catch {
    return false;
  }
}
