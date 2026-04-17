import { JournalEntryModel, type IJournalEntry } from './journal.model.js';
import { encrypt, decrypt } from '../../utils/encryption.js';
import { assertOwnership } from '../../utils/ownershipCheck.js';
import { analyzeSentiment, checkEscalation } from '../../services/aiProxy.service.js';
import { EscalationLogModel } from '../escalation/escalation.model.js';
import { createError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import mongoose from 'mongoose';
import type { CreateJournalInput, UpdateJournalInput } from './journal.schema.js';

/**
 * Create a new journal entry.
 * - Encrypts content with AES-256-GCM before storage
 * - Fires async sentiment analysis (does NOT send raw text to AI — only anonymized summary)
 * - Fires async escalation check (sends text ephemerally — never stored by the AI service)
 */
export async function create(
  userId: string,
  input: CreateJournalInput,
): Promise<Record<string, unknown>> {
  const { content, moodScore, tags, voiceTranscript } = input;

  // Encrypt before storage — plaintext never persisted
  const { iv, ciphertext, tag } = encrypt(content);

  const entry = await JournalEntryModel.create({
    userId,
    encryptedContent: ciphertext,
    iv,
    encryptionTag: tag,
    moodScore,
    tags,
    voiceTranscript,
  });

  // Async sentiment analysis — anonymized (word count, mood, not raw text)
  analyzeSentiment({ moodScore, wordCount: content.split(/\s+/).length, userId })
    .then(async (sentiment) => {
      await JournalEntryModel.findByIdAndUpdate(entry._id, { sentimentSummary: sentiment });
    })
    .catch((err) => logger.error('Sentiment analysis failed', { error: err.message }));

  // Async escalation check — text is ephemeral, never stored by the AI service
  checkEscalation({ userId, source: 'journal', text: content })
    .then(async (result) => {
      if (result.triggered && result.level) {
        await EscalationLogModel.create({
          userId: new mongoose.Types.ObjectId(userId),
          triggerSource: 'journal',
          level: result.level,
          keywordMatch: result.patterns,
          actionTaken:
            result.level === 3
              ? 'crisis_banner_shown'
              : result.level === 2
                ? 'counsellor_prompted'
                : 'suggestion_shown',
          dismissed: false,
        });
        logger.warn('Escalation auto-triggered from journal', { userId, level: result.level });
      }
    })
    .catch((err: Error) => logger.error('Journal escalation check failed', { error: err.message }));

  return formatEntry(entry, content);
}

/** List journal entries (metadata only — content not returned in list view). */
export async function list(
  userId: string,
  query: Record<string, string>,
): Promise<{ entries: unknown[]; pagination: Record<string, number> }> {
  const page = Math.max(1, parseInt(query['page'] ?? '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(query['limit'] ?? '20', 10)));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { userId, isDeleted: false };
  if (query['tag']) filter['tags'] = query['tag'];

  const [entries, total] = await Promise.all([
    JournalEntryModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-encryptedContent -iv -encryptionTag'), // Never return encrypted blob in list
    JournalEntryModel.countDocuments(filter),
  ]);

  return {
    entries,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

/** Get single journal entry with decrypted content. */
export async function getById(userId: string, entryId: string): Promise<Record<string, unknown>> {
  const entry = await assertOwnership(JournalEntryModel, entryId, userId);
  const content = decrypt({
    iv: entry.iv,
    ciphertext: entry.encryptedContent,
    tag: entry.encryptionTag,
  });
  return formatEntry(entry, content);
}

/** Update a journal entry — re-encrypts content if provided. */
export async function update(
  userId: string,
  entryId: string,
  input: UpdateJournalInput,
): Promise<Record<string, unknown>> {
  await assertOwnership(JournalEntryModel, entryId, userId);

  const updateData: Record<string, unknown> = {};
  if (input.moodScore !== undefined) updateData['moodScore'] = input.moodScore;
  if (input.tags !== undefined) updateData['tags'] = input.tags;

  if (input.content) {
    const { iv, ciphertext, tag } = encrypt(input.content);
    updateData['encryptedContent'] = ciphertext;
    updateData['iv'] = iv;
    updateData['encryptionTag'] = tag;
  }

  const updated = await JournalEntryModel.findByIdAndUpdate(
    entryId,
    { $set: updateData },
    { new: true, runValidators: true },
  );

  if (!updated) throw createError('Journal entry not found', 404, 'NOT_FOUND');

  const content = input.content ?? decrypt({
    iv: updated.iv,
    ciphertext: updated.encryptedContent,
    tag: updated.encryptionTag,
  });

  return formatEntry(updated, content);
}

/** Soft-delete a journal entry. */
export async function softDelete(userId: string, entryId: string): Promise<void> {
  await assertOwnership(JournalEntryModel, entryId, userId);
  await JournalEntryModel.findByIdAndUpdate(entryId, { isDeleted: true });
}

/** Export all decrypted entries for a user (GDPR). */
export async function exportAll(userId: string): Promise<Record<string, unknown>[]> {
  const entries = await JournalEntryModel.find({ userId, isDeleted: false }).sort({ createdAt: -1 });
  return entries.map((entry) => {
    const content = decrypt({
      iv: entry.iv,
      ciphertext: entry.encryptedContent,
      tag: entry.encryptionTag,
    });
    return formatEntry(entry, content);
  });
}

/** Format an entry for API response — strips encryption fields. */
function formatEntry(entry: IJournalEntry, content: string): Record<string, unknown> {
  return {
    _id: entry._id,
    userId: entry.userId,
    content,    // Decrypted plaintext for authorized requests
    moodScore: entry.moodScore,
    tags: entry.tags,
    voiceTranscript: entry.voiceTranscript,
    sentimentSummary: entry.sentimentSummary,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    // encryptedContent, iv, encryptionTag are intentionally NOT included
  };
}
