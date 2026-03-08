import { createContext } from 'react';

export type AuthTokenContextValue = {
  getToken: () => Promise<string | null>;
  setToken: (token: string | null) => void;
  logout: () => Promise<void>;
};

export const AuthTokenContext = createContext<AuthTokenContextValue | null>(
  null,
);
