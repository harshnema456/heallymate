import { type Model, Types } from 'mongoose';

/**
 * Assert that a resource exists AND belongs to the requesting user.
 *
 * Security rules:
 * - Always returns 404 (never 403) to prevent disclosing resource existence to wrong users.
 * - Filters by both _id AND userId in a single query — no IDOR possible.
 * - Used in EVERY controller that accesses a resource by ID.
 *
 * @example
 * const journal = await assertOwnership(JournalEntry, req.params.id, req.user._id);
 */
export async function assertOwnership<T>(
  ModelClass: Model<T>,
  resourceId: string,
  userId: string,
): Promise<T> {
  if (!Types.ObjectId.isValid(resourceId)) {
    const err = Object.assign(new Error('Resource not found'), {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
    throw err;
  }

  const doc = await ModelClass.findOne({
    _id: new Types.ObjectId(resourceId),
    userId: new Types.ObjectId(userId),
    isDeleted: false,
  });

  if (!doc) {
    const err = Object.assign(new Error('Resource not found'), {
      statusCode: 404,
      code: 'NOT_FOUND',
    });
    throw err;
  }

  return doc;
}
