import { ConfigService } from '@nestjs/config';

/**
 * Read a config value as number. Env vars are always strings; use this to parse.
 */
export function getConfigNumber(
  config: ConfigService,
  key: string,
  defaultValue: number,
): number {
  const raw = config.get<string>(key);
  if (raw === undefined || raw === null || raw === '') {
    return defaultValue;
  }
  const n = Number(raw);
  return Number.isFinite(n) ? n : defaultValue;
}

/**
 * Read a config value as boolean. Env vars are always strings; use this to parse.
 */
export function getConfigBoolean(
  config: ConfigService,
  key: string,
  defaultValue: boolean,
): boolean {
  const raw = config.get<string | boolean>(key);
  if (raw === undefined || raw === null || raw === '') {
    return defaultValue;
  }
  if (typeof raw === 'boolean') return raw;
  const s = String(raw).toLowerCase();
  if (s === 'true' || s === '1') return true;
  if (s === 'false' || s === '0') return false;
  return defaultValue;
}
