'use client';

import { createContext, useContext, useEffect, ReactNode } from 'react';
import { useAuthStore, type AuthUser } from '@/store/authStore';
import { apiClient } from '@/lib/api/client';
import { tokenStore } from './tokenStore';
import { refreshClient } from '@/lib/api/refreshClient';

const AuthContext = createContext<null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setUser, setLoading, logout } = useAuthStore();

  useEffect(() => {
    // On mount: try to silently refresh the access token using the HttpOnly cookie
    const initAuth = async () => {
      try {
        const { data } = await refreshClient.post('/auth/refresh');
        tokenStore.set(data.data.accessToken);

        // Fetch user profile
        const profileRes = await apiClient.get<{ success: boolean; data: AuthUser }>('/users/me');
        setUser(profileRes.data.data);
      } catch {
        // No valid session — user not logged in
        tokenStore.clear();
        logout();
      }
    };

    initAuth();
  }, [setUser, logout]);

  return <AuthContext.Provider value={null}>{children}</AuthContext.Provider>;
}
