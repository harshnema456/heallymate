import { z } from 'zod';

/** Schema for user-triggered escalation log (e.g. from chat/journal) */
export const triggerEscalationSchema = z.object({
  triggerSource: z.enum(['journal', 'chat']),
  level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  keywordMatch: z.array(z.string().max(100)).max(20).default([]),
  actionTaken: z.enum([
    'suggestion_shown',
    'counsellor_prompted',
    'crisis_banner_shown',
  ]),
  sessionId: z.string().optional(),
});

export const dismissEscalationSchema = z.object({
  dismissed: z.literal(true),
});

export type TriggerEscalationInput = z.infer<typeof triggerEscalationSchema>;
