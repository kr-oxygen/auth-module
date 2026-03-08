import { useMemo, type ReactNode } from 'react';
import { getApiBaseUrl } from '../../config';
import type { FetchConfig } from '../../hooks/useFetch';
import { ROUTES } from '../../routes';
import { AUTH_TOKEN_KEY, FetchConfigContext } from './fetchConfigContextRef';

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function FetchConfigProvider({ children }: { children: ReactNode }) {
  const config = useMemo<FetchConfig>(
    () => ({
      baseUrl: getApiBaseUrl(),
      getToken: (): Promise<string | null> =>
        Promise.resolve(getStoredToken()),
      onUnauthorized: (): void => {
        if (typeof window === 'undefined') return;
        localStorage.removeItem(AUTH_TOKEN_KEY);
        const path = window.location.pathname;
        if (path !== ROUTES.SIGN_IN && path !== ROUTES.SIGN_UP) {
          window.location.href = ROUTES.SIGN_IN;
        }
      },
    }),
    [],
  );

  return (
    <FetchConfigContext.Provider value={config}>
      {children}
    </FetchConfigContext.Provider>
  );
}
