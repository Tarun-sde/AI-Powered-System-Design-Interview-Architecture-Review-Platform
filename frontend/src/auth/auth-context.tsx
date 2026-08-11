import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, setAccessToken, setOnAuthLost } from '@/lib/api';

type Identity = { id: string; email: string };

type AuthValue = {
  user: Identity | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Identity | null>(null);
  const [loading, setLoading] = useState(true);

  const adopt = useCallback((session: { accessToken: string; user: Identity }) => {
    setAccessToken(session.accessToken);
    setUser(session.user);
  }, []);

  // The access token lives in memory only, so a reload has to re-mint it from
  // the refresh cookie before we can decide logged-in vs logged-out.
  useEffect(() => {
    setOnAuthLost(() => {
      setAccessToken(null);
      setUser(null);
    });
    api
      .refresh()
      .then(adopt)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
    return () => setOnAuthLost(null);
  }, [adopt]);

  const value: AuthValue = {
    user,
    loading,
    login: async (email, password) => adopt(await api.login(email, password)),
    signup: async (email, password) => adopt(await api.signup(email, password)),
    logout: async () => {
      await api.logout().catch(() => undefined);
      setAccessToken(null);
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
