import { z } from 'zod';

export const createJournalSchema = z.object({
  content: z.string().min(1, 'Content cannot be empty').max(50000),
  moodScore: z.number().int().min(1).max(10),
  tags: z.array(z.string().trim().max(50)).max(20).default([]),
  voiceTranscript: z.boolean().default(false),
});

export const updateJournalSchema = z.object({
  content: z.string().min(1).max(50000).optional(),
  moodScore: z.number().int().min(1).max(10).optional(),
  tags: z.array(z.string().trim().max(50)).max(20).optional(),
});

export const journalListQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().int().min(1).max(100)).default('20'),
  tag: z.string().optional(),
});

export type CreateJournalInput = z.infer<typeof createJournalSchema>;
export type UpdateJournalInput = z.infer<typeof updateJournalSchema>;
export type JournalListQuery = z.infer<typeof journalListQuerySchema>;
