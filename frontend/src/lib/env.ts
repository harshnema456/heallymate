import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().url('NEXT_PUBLIC_API_BASE_URL must be a valid URL'),
  NEXT_PUBLIC_APP_NAME: z.string().default('HealyMate'),
});

const parsed = envSchema.safeParse({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
});

if (!parsed.success) {
  console.error('❌ Invalid frontend environment variables:');
  console.error(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
  // In browser context we warn; in build context we throw
  if (typeof window === 'undefined') {
    throw new Error('Invalid environment variables — fix before building');
  }
}

export const env = parsed.success
  ? parsed.data
  : { NEXT_PUBLIC_API_BASE_URL: 'http://localhost:5000', NEXT_PUBLIC_APP_NAME: 'HealyMate' };
