import jwt, { type SignOptions, type JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AccessTokenPayload {
  sub: string;   // user._id as string
  role: 'user' | 'counsellor' | 'admin';
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  type: 'refresh';
}

/**
 * Sign a short-lived access token (15 minutes).
 * Returned in JSON response body — stored in-memory on the client.
 */
export function signAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string {
  const opts: SignOptions = { expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign({ ...payload, type: 'access' }, env.JWT_ACCESS_SECRET, opts);
}

/**
 * Sign a long-lived refresh token (7 days).
 * Set as HttpOnly; Secure; SameSite=Strict cookie — never in response body.
 */
export function signRefreshToken(userId: string): string {
  const opts: SignOptions = { expiresIn: env.JWT_REFRESH_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign({ sub: userId, type: 'refresh' }, env.JWT_REFRESH_SECRET, opts);
}

/**
 * Verify and decode an access token.
 * Throws if expired or tampered.
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload & AccessTokenPayload;
  if (decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  return decoded;
}

/**
 * Verify and decode a refresh token.
 * Throws if expired or tampered.
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload & RefreshTokenPayload;
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }
  return decoded;
}
