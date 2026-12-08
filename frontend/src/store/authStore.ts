import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthResponse } from '../types/auth';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (data: AuthResponse) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (data) => {
        const mappedRole = (data.role as string) === 'HR_MANAGER' ? 'HR' : data.role;
        set({
          user: {
            id: data.id,
            username: data.username,
            email: data.email,
            role: mappedRole,
          },
          token: data.token,
          isAuthenticated: true,
        });
        localStorage.setItem('token', data.token);
      },
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem('token');
      },
    }),
    {
      name: 'auth-storage',
      // We only persist the user and isAuthenticated state. Token is managed by the store and localstorage sync
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated, token: state.token }),
    }
  )
);
