import { useContext } from 'react';
import { AuthTokenContext } from './authTokenContextRef';

export function useAuthToken() {
  const ctx = useContext(AuthTokenContext);
  if (!ctx) {
    throw new Error('useAuthToken must be used within AuthTokenProvider');
  }
  return ctx;
}
