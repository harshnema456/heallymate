import axios from 'axios';
import { tokenStore } from '@/auth/tokenStore';
import { env } from '@/lib/env';

/**
 * Primary Axios client — attaches access token to every request.
 * On 401, attempts to refresh the token using the refresh client (no loop).
 */
export const apiClient = axios.create({
  baseURL: `${env.NEXT_PUBLIC_API_BASE_URL}/api/v1`,
  withCredentials: true, // Send HttpOnly refresh cookie automatically
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach access token if available
apiClient.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle 401 with silent refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { refreshClient } = await import('./refreshClient');
        const { data } = await refreshClient.post('/auth/refresh');
        tokenStore.set(data.data.accessToken);
        originalRequest.headers['Authorization'] = `Bearer ${data.data.accessToken}`;
        return apiClient(originalRequest);
      } catch {
        // Refresh failed — clear token and redirect to login
        tokenStore.clear();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  },
);
