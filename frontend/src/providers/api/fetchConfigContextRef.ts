import { createContext } from 'react';
import type { FetchConfig } from '../../hooks/useFetch';

export const AUTH_TOKEN_KEY = 'auth_token';

export const FetchConfigContext = createContext<FetchConfig | null>(null);
