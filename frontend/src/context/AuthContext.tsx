import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { User } from '../types';

interface AuthState {
  token: string | null;
  user: User | null;
}

interface AuthContextValue extends AuthState {
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, adminCode?: string) => Promise<void>;
  logout: () => void;
}

export interface AuthProviderProps {
  children: React.ReactNode;
  /** Called when a protected API call returns 401 (token expired / invalid). */
  onSessionExpired?: () => void;
}

const STORAGE_KEY = 'eventpulse_auth';

function loadInitialAuth(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: null, user: null };
    const parsed = JSON.parse(raw) as AuthState;
    if (parsed.token && parsed.user) return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return { token: null, user: null };
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children, onSessionExpired }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>(loadInitialAuth);

  const persist = useCallback((next: AuthState) => {
    setState(next);
    if (next.token && next.user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiClient.login({ email, password });
      persist({ token: res.token, user: res.user });
    },
    [persist]
  );

  const register = useCallback(
    async (name: string, email: string, password: string, adminCode?: string) => {
      const res = await apiClient.register({ name, email, password, adminCode });
      persist({ token: res.token, user: res.user });
    },
    [persist]
  );

  const logout = useCallback(() => {
    persist({ token: null, user: null });
  }, [persist]);

  useEffect(() => {
    // Wire logout + optional session-expiry notification into the API client.
    // This runs on every protected call that returns 401.
    apiClient.setOnUnauthorized(() => {
      logout();
      onSessionExpired?.();
    });
    return () => {
      apiClient.setOnUnauthorized(null);
    };
  }, [logout, onSessionExpired]);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        isAuthenticated: Boolean(state.token && state.user),
        isAdmin: state.user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
