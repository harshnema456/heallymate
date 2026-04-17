import axios from 'axios';
import { env } from '@/lib/env';

/**
 * Separate Axios instance used ONLY for token refresh.
 * This must never share the same interceptor that handles 401 —
 * to prevent infinite refresh loops.
 */
export const refreshClient = axios.create({
  baseURL: `${env.NEXT_PUBLIC_API_BASE_URL}/api/v1`,
  withCredentials: true, // Sends the HttpOnly refresh cookie
  headers: { 'Content-Type': 'application/json' },
});
