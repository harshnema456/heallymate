import mongoose from 'mongoose';
import { EscalationLogModel } from './escalation.model.js';
import { createError } from '../../middleware/errorHandler.js';
import { logger } from '../../utils/logger.js';
import type { TriggerEscalationInput } from './escalation.schema.js';

/**
 * Create an escalation log record.
 * Called when the AI service detects crisis signals in chat or journal entries.
 * NEVER store raw user text — only pattern names and metadata.
 */
export async function triggerEscalation(
  userId: string,
  input: TriggerEscalationInput,
): Promise<InstanceType<typeof EscalationLogModel>> {
  const log = await EscalationLogModel.create({
    userId: new mongoose.Types.ObjectId(userId),
    sessionId: input.sessionId ? new mongoose.Types.ObjectId(input.sessionId) : null,
    triggerSource: input.triggerSource,
    level: input.level,
    keywordMatch: input.keywordMatch,
    actionTaken: input.actionTaken,
    dismissed: false,
  });

  logger.warn('Escalation triggered', {
    userId,
    level: input.level,
    source: input.triggerSource,
    action: input.actionTaken,
  });

  return log;
}

/**
 * Mark an escalation log as dismissed by the user.
 */
export async function dismissEscalation(
  escalationId: string,
  userId: string,
): Promise<InstanceType<typeof EscalationLogModel>> {
  const log = await EscalationLogModel.findOneAndUpdate(
    { _id: escalationId, userId: new mongoose.Types.ObjectId(userId) },
    { dismissed: true },
    { new: true },
  );
  if (!log) throw createError('Escalation log not found', 404, 'NOT_FOUND');
  return log;
}

/**
 * List a user's own escalation history (paginated).
 * Returns anonymized data — no raw text ever stored.
 */
export async function getUserEscalations(
  userId: string,
  page: number,
  limit: number,
) {
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    EscalationLogModel.find({ userId: new mongoose.Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    EscalationLogModel.countDocuments({ userId: new mongoose.Types.ObjectId(userId) }),
  ]);
  return { logs, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}

/**
 * Admin: list all escalation logs (anonymized — userId excluded from response).
 */
export async function getAllEscalations(page: number, limit: number) {
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    EscalationLogModel.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-userId')
      .lean(),
    EscalationLogModel.countDocuments(),
  ]);
  return { logs, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}
