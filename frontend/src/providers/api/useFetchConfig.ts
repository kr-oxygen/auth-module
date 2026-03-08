import { useContext } from 'react';
import { FetchConfigContext } from './fetchConfigContextRef';

export function useFetchConfig() {
  const ctx = useContext(FetchConfigContext);
  if (!ctx) {
    throw new Error('useFetchConfig must be used within FetchConfigProvider');
  }
  return ctx;
}
