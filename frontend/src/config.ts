/**
 * API base URL. Uses process.env.REACT_APP_API_URL (vite-plugin-env-compatible)
 * or import.meta.env.REACT_APP_API_URL as fallback.
 */
export function getApiBaseUrl(): string {
  if (typeof process !== 'undefined' && process.env?.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  const meta = typeof import.meta !== 'undefined' ? import.meta.env : undefined;
  return (meta as ImportMetaEnv)?.REACT_APP_API_URL ?? '';
}
