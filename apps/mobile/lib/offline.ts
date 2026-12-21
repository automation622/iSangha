import { Platform } from 'react-native';
import { safeGetItem, safeSetItem } from './safeStorage';

/**
 * Offline-first outbox: reflections, replies and pledges made without a
 * connection are queued on-device and flushed when connectivity returns.
 * Low-bandwidth friendly — nothing here needs a fast network to feel calm.
 * Connectivity seam: web uses navigator.onLine; native probes the API
 * when configured, otherwise assumes online (requests already fall back).
 */
export type OutboxKind = 'reflection' | 'reply' | 'donation-pledge' | 'sos-note';
export interface OutboxItem { id: string; kind: OutboxKind; payload: Record<string, unknown>; createdAt: string; attempts: number }
const KEY = 'isangha-outbox-v1';
type Handler = (item: OutboxItem) => Promise<boolean>;
const handlers = new Map<OutboxKind, Handler>();
const listeners = new Set<(online: boolean, queued: number) => void>();
let online = true;

export const registerOutboxHandler = (kind: OutboxKind, h: Handler) => { handlers.set(kind, h); };
export const isOnline = () => online;
export function subscribeOffline(fn: (online: boolean, queued: number) => void) {
  listeners.add(fn); void queuedCount().then((q) => fn(online, q));
  return () => { listeners.delete(fn); };
}
async function load(): Promise<OutboxItem[]> {
  try { const raw = await safeGetItem(KEY); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
async function emit() { const q = (await load()).length; listeners.forEach((f) => f(online, q)); }
export async function queuedCount(): Promise<number> { return (await load()).length; }
export async function enqueue(kind: OutboxKind, payload: Record<string, unknown>): Promise<OutboxItem> {
  const item: OutboxItem = { id: `ob-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, kind, payload, createdAt: new Date().toISOString(), attempts: 0 };
  await safeSetItem(KEY, JSON.stringify([...(await load()), item].slice(-200)));
  await emit(); void flushOutbox(); return item;
}
/** Flush queued items through registered handlers; failures stay queued. */
export async function flushOutbox(): Promise<{ sent: number; remaining: number }> {
  if (!online) return { sent: 0, remaining: await queuedCount() };
  const items = await load(); const keep: OutboxItem[] = []; let sent = 0;
  for (const item of items) {
    const h = handlers.get(item.kind);
    let ok = false;
    if (h) { try { ok = await h(item); } catch { ok = false; } }
    if (ok) sent += 1; else keep.push({ ...item, attempts: item.attempts + 1 });
  }
  await safeSetItem(KEY, JSON.stringify(keep)); await emit();
  return { sent, remaining: keep.length };
}
export function setOnline(next: boolean) {
  if (online === next) return; online = next; void emit();
  if (next) void flushOutbox();
}
/** Start watching connectivity (web events; native = probe on demand). */
export function startConnectivityWatch() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    online = navigator.onLine;
    window.addEventListener('online', () => setOnline(true));
    window.addEventListener('offline', () => setOnline(false));
  }
  void emit();
}
