import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { UserModel } from '../users/user.model.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../../services/email.service.js';
import { createError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import type { RegisterInput, LoginInput, ResetPasswordInput } from './auth.schema.js';

const BCRYPT_ROUNDS = 12; // ≥ 10 per security checklist
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Register a new user.
 * - Hashes password with bcrypt (cost 12)
 * - Generates email verification token
 * - Sends verification email
 */
export async function register(input: RegisterInput): Promise<void> {
  const { name, email, password } = input;

  // Check for existing user — generic conflict response
  const existing = await UserModel.findOne({ email, isDeleted: false });
  if (existing) {
    throw createError('Email already in use', 409, 'CONFLICT');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const verifyToken = crypto.randomBytes(32).toString('hex');
  const verifyTokenHash = await bcrypt.hash(verifyToken, 10);

  await UserModel.create({
    name,
    email,
    passwordHash,
    emailVerifyTokenHash: verifyTokenHash,
    emailVerifyTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  });

  // Send async — don't await (user created regardless of email success)
  sendVerificationEmail(email, name, verifyToken).catch((err) =>
    logger.error('Failed to send verification email', { error: err.message }),
  );
}

/**
 * Authenticate user with email + password.
 * - Checks account lockout
 * - Increments failed attempts
 * - Returns access + refresh token pair on success
 */
export async function login(input: LoginInput): Promise<{
  accessToken: string;
  refreshToken: string;
  user: InstanceType<typeof UserModel>;
}> {
  const { email, password } = input;

  const user = await UserModel.findOne({ email, isDeleted: false }).select('+passwordHash +refreshTokenHash +loginAttempts +lockUntil');
  if (!user) {
    // Generic error — don't reveal whether email exists
    throw createError('Invalid email or password', 401, 'UNAUTHORIZED');
  }

  // Check lockout
  if (user.lockUntil && user.lockUntil > new Date()) {
    const waitMinutes = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60_000);
    throw createError(
      `Account locked. Try again in ${waitMinutes} minute(s).`,
      401,
      'UNAUTHORIZED',
    );
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    // Increment failed attempts
    const attempts = (user.loginAttempts || 0) + 1;
    const update: Record<string, unknown> = { loginAttempts: attempts };
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      update['lockUntil'] = new Date(Date.now() + LOCK_DURATION_MS);
      update['loginAttempts'] = 0;
      logger.warn('Account locked due to too many failed attempts', { userId: user._id });
    }
    await UserModel.findByIdAndUpdate(user._id, update);
    throw createError('Invalid email or password', 401, 'UNAUTHORIZED');
  }

  // Check email verification - BYPASSED FOR LOCAL DEV
  // if (!user.emailVerified) {
  //   throw createError('Please verify your email before logging in', 401, 'UNAUTHORIZED');
  // }

  // Reset lockout on successful login
  await UserModel.findByIdAndUpdate(user._id, { loginAttempts: 0, lockUntil: null });

  // Generate tokens
  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
  const refreshToken = signRefreshToken(user._id.toString());

  // Hash refresh token before storing (bcrypt, cost 10)
  const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await UserModel.findByIdAndUpdate(user._id, {
    refreshTokenHash,
    refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return { accessToken, refreshToken, user };
}

/**
 * Rotate refresh tokens.
 * - Verifies the incoming refresh token
 * - Compares against the bcrypt hash stored in DB
 * - Detects token reuse (breach signal) → revokes all sessions
 * - Issues new token pair
 */
export async function refreshTokens(incomingToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  let payload;
  try {
    payload = verifyRefreshToken(incomingToken);
  } catch {
    throw createError('Invalid or expired refresh token', 401, 'REFRESH_TOKEN_INVALID');
  }

  const user = await UserModel.findById(payload.sub).select('+refreshTokenHash +refreshTokenExpiresAt');
  if (!user || !user.refreshTokenHash) {
    throw createError('Refresh token not found', 401, 'REFRESH_TOKEN_INVALID');
  }

  // Compare tokens using bcrypt (timing-safe)
  const tokenMatch = await bcrypt.compare(incomingToken, user.refreshTokenHash);
  if (!tokenMatch) {
    // BREACH SIGNAL: old token reused after rotation — revoke all sessions
    logger.warn('Refresh token reuse detected — revoking all sessions', { userId: user._id });
    await UserModel.findByIdAndUpdate(user._id, {
      refreshTokenHash: null,
      refreshTokenExpiresAt: null,
    });
    throw createError('Session compromised. Please log in again.', 401, 'REFRESH_TOKEN_INVALID');
  }

  // Check expiry
  if (user.refreshTokenExpiresAt && user.refreshTokenExpiresAt < new Date()) {
    throw createError('Refresh token expired', 401, 'REFRESH_TOKEN_INVALID');
  }

  // Rotate: issue new pair, invalidate old
  const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role });
  const newRefreshToken = signRefreshToken(user._id.toString());
  const newRefreshHash = await bcrypt.hash(newRefreshToken, 10);

  await UserModel.findByIdAndUpdate(user._id, {
    refreshTokenHash: newRefreshHash,
    refreshTokenExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return { accessToken, refreshToken: newRefreshToken };
}

/**
 * Logout — clears refresh token from DB.
 */
export async function logout(incomingToken: string): Promise<void> {
  try {
    const payload = verifyRefreshToken(incomingToken);
    await UserModel.findByIdAndUpdate(payload.sub, {
      refreshTokenHash: null,
      refreshTokenExpiresAt: null,
    });
  } catch {
    // Silently ignore — token may already be invalid
  }
}

/**
 * Verify email with token.
 */
export async function verifyEmail(token: string): Promise<void> {
  // Find users with pending verification
  const users = await UserModel.find({
    emailVerified: false,
    emailVerifyTokenExpiresAt: { $gt: new Date() },
    isDeleted: false,
  }).select('+emailVerifyTokenHash');

  for (const user of users) {
    if (user.emailVerifyTokenHash) {
      const match = await bcrypt.compare(token, user.emailVerifyTokenHash);
      if (match) {
        await UserModel.findByIdAndUpdate(user._id, {
          emailVerified: true,
          emailVerifyTokenHash: null,
          emailVerifyTokenExpiresAt: null,
        });
        return;
      }
    }
  }

  throw createError('Invalid or expired verification token', 400, 'INVALID_REQUEST');
}

/**
 * Send password reset email.
 * Returns silently even if email not found (prevent enumeration).
 */
export async function forgotPassword(email: string): Promise<void> {
  const user = await UserModel.findOne({ email, isDeleted: false });
  if (!user) return; // Silent — don't reveal email existence

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenHash = await bcrypt.hash(resetToken, 10);

  await UserModel.findByIdAndUpdate(user._id, {
    passwordResetTokenHash: resetTokenHash,
    passwordResetTokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
  });

  await sendPasswordResetEmail(user.email, user.name, resetToken);
}

/**
 * Reset password with token.
 * Clears all active sessions on password change.
 */
export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const { token, password } = input;

  const users = await UserModel.find({
    passwordResetTokenExpiresAt: { $gt: new Date() },
    isDeleted: false,
  }).select('+passwordResetTokenHash');

  for (const user of users) {
    if (user.passwordResetTokenHash) {
      const match = await bcrypt.compare(token, user.passwordResetTokenHash);
      if (match) {
        const newPasswordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
        await UserModel.findByIdAndUpdate(user._id, {
          passwordHash: newPasswordHash,
          passwordResetTokenHash: null,
          passwordResetTokenExpiresAt: null,
          // Revoke all sessions on password change
          refreshTokenHash: null,
          refreshTokenExpiresAt: null,
        });
        return;
      }
    }
  }

  throw createError('Invalid or expired reset token', 400, 'INVALID_REQUEST');
}
