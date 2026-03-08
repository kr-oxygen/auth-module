import { createContext } from 'react';
import type { User } from '../providers/api/auth.types';

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  token: string | null;
  getToken: () => Promise<string | null>;
  onUnauthorized: () => void;
  baseUrl: string;
  register: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  refreshUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);
