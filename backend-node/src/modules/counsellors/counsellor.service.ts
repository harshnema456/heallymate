import { CounsellorModel, CounsellorSessionModel } from './counsellor.model.js';
import { assertOwnership } from '../../utils/ownershipCheck.js';
import { createError } from '../../middleware/errorHandler.js';
import { sendBookingConfirmationEmail } from '../../services/email.service.js';
import { UserModel } from '../users/user.model.js';
import type { BookSessionInput, ReviewSessionInput, CounsellorListQuery } from './counsellor.schema.js';

export async function listCounsellors(query: CounsellorListQuery) {
  const { page, limit, specialty, language } = query;
  const filter: Record<string, unknown> = { isVerified: true };
  if (specialty) filter['specialties'] = specialty;
  if (language) filter['languages'] = language;

  const skip = (page - 1) * limit;
  const [counsellors, total] = await Promise.all([
    CounsellorModel.find(filter).skip(skip).limit(limit).sort({ rating: -1 }),
    CounsellorModel.countDocuments(filter),
  ]);
  return { counsellors, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}

export async function getCounsellor(counsellorId: string) {
  const counsellor = await CounsellorModel.findById(counsellorId);
  if (!counsellor) throw createError('Counsellor not found', 404, 'NOT_FOUND');
  return counsellor;
}

export async function bookSession(userId: string, input: BookSessionInput) {
  const counsellor = await CounsellorModel.findById(input.counsellorId);
  if (!counsellor) throw createError('Counsellor not found', 404, 'NOT_FOUND');

  const session = await CounsellorSessionModel.create({
    userId,
    counsellorId: input.counsellorId,
    scheduledAt: new Date(input.scheduledAt),
    durationMinutes: input.durationMinutes,
    userNotes: input.userNotes,
  });

  // Send confirmation emails async
  const user = await UserModel.findById(userId);
  if (user) {
    sendBookingConfirmationEmail(user.email, user.name, session.scheduledAt).catch(() => {});
  }

  return session;
}

export async function cancelSession(userId: string, sessionId: string) {
  await assertOwnership(CounsellorSessionModel, sessionId, userId);
  return CounsellorSessionModel.findByIdAndUpdate(
    sessionId,
    { status: 'cancelled' },
    { new: true },
  );
}

export async function reviewSession(userId: string, sessionId: string, input: ReviewSessionInput) {
  await assertOwnership(CounsellorSessionModel, sessionId, userId);
  const session = await CounsellorSessionModel.findOneAndUpdate(
    { _id: sessionId, userId, status: 'completed' },
    { rating: input.rating, review: input.review },
    { new: true },
  );
  if (!session) throw createError('Session not found or not completed', 404, 'NOT_FOUND');

  // Update counsellor average rating
  const stats = await CounsellorSessionModel.aggregate([
    { $match: { counsellorId: session.counsellorId, rating: { $ne: null } } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats[0]) {
    await CounsellorModel.findByIdAndUpdate(session.counsellorId, {
      rating: Math.round(stats[0]['avg'] * 10) / 10,
      reviewCount: stats[0]['count'],
    });
  }
  return session;
}

export async function getUserSessions(userId: string, page: number, limit: number) {
  const skip = (page - 1) * limit;
  const [sessions, total] = await Promise.all([
    CounsellorSessionModel.find({ userId }).sort({ scheduledAt: -1 }).skip(skip).limit(limit),
    CounsellorSessionModel.countDocuments({ userId }),
  ]);
  return { sessions, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}
