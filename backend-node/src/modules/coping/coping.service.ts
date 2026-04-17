import { CopingExerciseModel, UserCopingProgressModel } from './coping.model.js';
import { getRecommendedCoping } from '../../services/aiProxy.service.js';
import type { CopingListQuery } from './coping.schema.js';

export async function getRecommended(userId: string) {
  // Calls Python FastAPI RAG endpoint — falls back to static if AI unavailable
  try {
    return await getRecommendedCoping(userId);
  } catch {
    return CopingExerciseModel.find().limit(3).sort({ createdAt: -1 });
  }
}

export async function listExercises(query: CopingListQuery) {
  const { page, limit, category } = query;
  const filter: Record<string, unknown> = {};
  if (category) filter['category'] = category;

  const skip = (page - 1) * limit;
  const [exercises, total] = await Promise.all([
    CopingExerciseModel.find(filter).sort({ category: 1 }).skip(skip).limit(limit),
    CopingExerciseModel.countDocuments(filter),
  ]);
  return { exercises, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
}

export async function markComplete(userId: string, exerciseId: string) {
  return UserCopingProgressModel.findOneAndUpdate(
    { userId, exerciseId },
    { status: 'completed', completedAt: new Date() },
    { upsert: true, new: true },
  );
}

export async function toggleFavourite(userId: string, exerciseId: string) {
  const existing = await UserCopingProgressModel.findOne({ userId, exerciseId, status: 'favourited' });
  if (existing) {
    await UserCopingProgressModel.deleteOne({ _id: existing._id });
    return { favourited: false };
  }
  await UserCopingProgressModel.create({ userId, exerciseId, status: 'favourited', completedAt: null });
  return { favourited: true };
}
