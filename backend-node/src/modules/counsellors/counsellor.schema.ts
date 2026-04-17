import { z } from 'zod';

export const counsellorListQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().int().min(1).max(50)).default('20'),
  specialty: z.string().optional(),
  language: z.string().optional(),
});

export const bookSessionSchema = z.object({
  counsellorId: z.string().min(1),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(30).max(120).default(50),
  userNotes: z.string().max(500).optional(),
});

export const reviewSessionSchema = z.object({
  rating: z.number().int().min(1).max(5),
  review: z.string().max(1000).optional(),
});

export type CounsellorListQuery = z.infer<typeof counsellorListQuerySchema>;
export type BookSessionInput = z.infer<typeof bookSessionSchema>;
export type ReviewSessionInput = z.infer<typeof reviewSessionSchema>;
