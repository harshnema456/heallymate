import { create } from 'zustand';

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'counsellor' | 'admin';
  emailVerified: boolean;
  theme: 'light' | 'dark';
  subscription: 'free' | 'pro' | 'enterprise';
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, isAuthenticated: false, isLoading: false }),
}));
