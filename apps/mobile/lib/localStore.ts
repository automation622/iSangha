import { safeGetItem, safeSetItem } from './safeStorage';

/** Typed JSON persistence seam: local now, server sync plugs in Phase B. */
export async function loadLocal<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await safeGetItem(`isangha:${key}`);
    return raw ? { ...fallback, ...(JSON.parse(raw) as object) } as T : fallback;
  } catch { return fallback; }
}
export async function saveLocal(key: string, value: unknown): Promise<void> {
  await safeSetItem(`isangha:${key}`, JSON.stringify(value));
}
export async function loadLocalList<T>(key: string, fallback: T[]): Promise<T[]> {
  try {
    const raw = await safeGetItem(`isangha:${key}`);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed as T[] : fallback;
  } catch { return fallback; }
}
