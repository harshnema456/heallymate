import { z } from 'zod';

export const copingListQuerySchema = z.object({
  page: z.string().transform(Number).pipe(z.number().int().min(1)).default('1'),
  limit: z.string().transform(Number).pipe(z.number().int().min(1).max(50)).default('20'),
  category: z
    .enum(['breathing', 'grounding', 'cbt', 'journaling', 'movement'])
    .optional(),
});

export type CopingListQuery = z.infer<typeof copingListQuerySchema>;
