import { UserModel, type IUser } from './user.model.js';
import { JournalEntryModel } from '../journals/journal.model.js';
import { AISessionModel } from '../sessions/session.model.js';
import { createError } from '../../middleware/errorHandler.js';
import type { UpdateProfileInput } from './user.schema.js';
import { logger } from '../../utils/logger.js';

/**
 * Fetch user by ID. Returns 404 if not found or soft-deleted.
 */
export async function getById(userId: string): Promise<IUser> {
  const user = await UserModel.findOne({ _id: userId, isDeleted: false });
  if (!user) throw createError('User not found', 404, 'NOT_FOUND');
  return user;
}

/**
 * Update user profile fields.
 * Only allows safe fields (no role, subscription, isDeleted, etc.)
 */
export async function update(userId: string, input: UpdateProfileInput): Promise<IUser> {
  const user = await UserModel.findOneAndUpdate(
    { _id: userId, isDeleted: false },
    { $set: input },
    { new: true, runValidators: true },
  );
  if (!user) throw createError('User not found', 404, 'NOT_FOUND');
  return user;
}

/**
 * GDPR Article 20 — Data Portability export.
 * Returns all user data including journal entries and AI sessions.
 * Decrypts journal content for the export.
 */
export async function exportUserData(userId: string): Promise<Record<string, unknown>> {
  const { decrypt } = await import('../../utils/encryption.js');

  const [user, journals, sessions] = await Promise.all([
    UserModel.findOne({ _id: userId, isDeleted: false }),
    JournalEntryModel.find({ userId, isDeleted: false }).sort({ createdAt: -1 }),
    AISessionModel.find({ userId }).sort({ createdAt: -1 }),
  ]);

  if (!user) throw createError('User not found', 404, 'NOT_FOUND');

  // Decrypt journal entries for export
  const decryptedJournals = journals.map((j) => ({
    _id: j._id,
    content: decrypt({ iv: j.iv, ciphertext: j.encryptedContent, tag: j.encryptionTag }),
    moodScore: j.moodScore,
    tags: j.tags,
    sentimentSummary: j.sentimentSummary,
    createdAt: j.createdAt,
  }));

  return {
    exportedAt: new Date().toISOString(),
    user: {
      name: user.name,
      email: user.email,
      timezone: user.timezone,
      subscription: user.subscription,
      createdAt: user.createdAt,
    },
    journals: decryptedJournals,
    aiSessions: sessions,
  };
}

/**
 * GDPR Article 17 — Right to Erasure (soft-delete).
 * User data is soft-deleted immediately.
 * A cron job hard-deletes after 30 days recovery window.
 */
export async function softDeleteUser(userId: string): Promise<void> {
  const result = await UserModel.findOneAndUpdate(
    { _id: userId, isDeleted: false },
    {
      isDeleted: true,
      deletedAt: new Date(),
      refreshTokenHash: null,
      refreshTokenExpiresAt: null,
    },
  );
  if (!result) throw createError('User not found', 404, 'NOT_FOUND');
  logger.info('User soft-deleted (GDPR)', { userId });
}

/**
 * Hard-delete user and all their data after 30-day recovery window.
 * Called by cron.service.ts — NOT exposed via API directly.
 */
export async function hardDeleteUser(userId: string): Promise<void> {
  await Promise.all([
    UserModel.findByIdAndDelete(userId),
    JournalEntryModel.deleteMany({ userId }),
    AISessionModel.deleteMany({ userId }),
  ]);
  logger.info('User hard-deleted (GDPR 30-day expiry)', { userId });
}

/**
 * Dashboard statistics for the current user.
 * Returns mood average, streak, entry count, session count.
 */
export async function getUserStats(userId: string) {
  const [journals, sessionCount] = await Promise.all([
    JournalEntryModel.find({ userId, isDeleted: false })
      .sort({ createdAt: -1 })
      .select('moodScore createdAt')
      .limit(100),
    AISessionModel.countDocuments({ userId }),
  ]);

  const entryCount = journals.length;
  const avgMood = entryCount > 0
    ? Math.round(journals.reduce((sum, j) => sum + j.moodScore, 0) / entryCount * 10) / 10
    : null;

  // Calculate consecutive-day streak
  let streak = 0;
  if (entryCount > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dayMs = 86400000;

    // Build a set of unique dates (YYYY-MM-DD)
    const dates = new Set(
      journals.map((j) => {
        const d = new Date(j.createdAt);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
    );

    // Count backwards from today
    let checkDate = today.getTime();
    while (dates.has(checkDate)) {
      streak++;
      checkDate -= dayMs;
    }
    // If no entry today but yesterday exists, count from yesterday
    if (streak === 0) {
      checkDate = today.getTime() - dayMs;
      while (dates.has(checkDate)) {
        streak++;
        checkDate -= dayMs;
      }
    }
  }

  return {
    avgMood,
    streak,
    entryCount,
    sessionCount,
  };
}
