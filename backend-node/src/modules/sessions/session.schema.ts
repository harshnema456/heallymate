import { z } from 'zod';

export const createSessionSchema = z.object({
  agentType: z.enum(['general', 'cbt', 'sfbt']).default('general'),
});

export const addMessageSchema = z.object({
  content: z.string().min(1).max(4000),
  role: z.enum(['user', 'assistant']),
  sentimentScore: z.number().min(-1).max(1).optional(),
});

export const sessionListQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().int().min(1).max(50)).default('20'),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type AddMessageInput = z.infer<typeof addMessageSchema>;
