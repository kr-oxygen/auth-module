import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useAuthProvider } from '../providers/api/useAuthProvider';
import { useAuthToken } from '../providers/api/useAuthToken';
import { getApiBaseUrl } from '../config';
import { ROUTES } from '../routes';
import type { User } from '../providers/api/auth.types';
import { AuthContext, type AuthContextValue } from './authContextRef';

const baseUrl = getApiBaseUrl();

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setTokenState] = useState<string | null>(null);

  const auth = useAuthProvider();
  const { getToken, setToken, logout } = useAuthToken();

  const onUnauthorized = useCallback(() => {
    setToken(null);
    setTokenState(null);
    setUser(null);
    if (typeof window !== 'undefined') {
      window.location.href = ROUTES.SIGN_IN;
    }
  }, [setToken]);

  const refreshUser = useCallback(async () => {
    const t = await getToken();
    if (!t) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await auth.meApi();
      setUser(me);
      setTokenState(t);
    } catch {
      setToken(null);
      setTokenState(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getToken, setToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const t = await getToken();
      if (cancelled) return;
      if (!t) {
        setLoading(false);
        return;
      }
      setTokenState(t);
      try {
        const me = await auth.meApi();
        if (cancelled) return;
        setUser(me);
      } catch {
        if (cancelled) return;
        setToken(null);
        setTokenState(null);
        setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getToken, setToken]);

  const register = useCallback(
    async (email: string, password: string) => {
      await auth.registerApi({ email, password });
      const { accessToken } = await auth.loginApi({ email, password });
      setToken(accessToken);
      setTokenState(accessToken);
      const me = await auth.meApi();
      setUser(me);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setToken],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const { accessToken } = await auth.loginApi({ email, password });
      setToken(accessToken);
      setTokenState(accessToken);
      const me = await auth.meApi();
      setUser(me);
    },
    [setToken],
  );

  const forgotPassword = useCallback(async (email: string) => {
    await auth.forgotPasswordApi({ email });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetPassword = useCallback(
    async (resetToken: string, newPassword: string) => {
      await auth.resetPasswordApi({ token: resetToken, newPassword });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const value: AuthContextValue = {
    user,
    loading,
    token,
    getToken,
    onUnauthorized,
    baseUrl,
    register,
    login,
    logout,
    forgotPassword,
    resetPassword,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
