import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  timezone: z.string().optional(),
  theme: z.enum(['light', 'dark']).optional(),
  notificationPrefs: z
    .object({
      emailReminders: z.boolean().optional(),
      pushNotifications: z.boolean().optional(),
      reminderTime: z
        .string()
        .regex(/^\d{2}:\d{2}$/, 'reminderTime must be HH:mm format')
        .optional(),
    })
    .optional(),
});

export const deleteAccountSchema = z.object({
  confirmText: z.literal('DELETE MY ACCOUNT', {
    errorMap: () => ({ message: 'You must type "DELETE MY ACCOUNT" to confirm' }),
  }),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
