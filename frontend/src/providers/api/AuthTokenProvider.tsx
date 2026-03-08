import { useCallback, type ReactNode } from 'react';
import { useFetch } from '../../hooks/useFetch';
import { ROUTES } from '../../routes';
import { AUTH_TOKEN_KEY } from './fetchConfigContextRef';
import { useFetchConfig } from './useFetchConfig';
import { AuthTokenContext, type AuthTokenContextValue } from './authTokenContextRef';

const AUTH_RESOURCE = '/auth';

export function AuthTokenProvider({ children }: { children: ReactNode }) {
  const config = useFetchConfig();
  const fetch = useFetch(config);

  const getToken = useCallback((): Promise<string | null> => {
    return config.getToken();
  }, [config]);

  const setToken = useCallback((token: string | null): void => {
    if (typeof window === 'undefined') return;
    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await fetch.post<void>(`${AUTH_RESOURCE}/logout`);
    } finally {
      setToken(null);
      if (typeof window !== 'undefined') {
        window.location.href = ROUTES.SIGN_IN;
      }
    }
  }, [fetch, setToken]);

  const value: AuthTokenContextValue = {
    getToken,
    setToken,
    logout,
  };

  return (
    <AuthTokenContext.Provider value={value}>
      {children}
    </AuthTokenContext.Provider>
  );
}
