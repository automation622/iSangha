/**
 * Marketplace/consent/SOS/warnings client seam. Enabled by
 * EXPO_PUBLIC_API_URL; every call falls back to local mock result
 * offline/on error so UI never dead-ends. Donation $0 always valid.
 */
import { getAuthToken, loadAuthToken } from './coreApi';
const BASE = process.env.EXPO_PUBLIC_API_URL;
export const fallbackTruth={persisted:false,source:'local-fallback',truth:'Not sent to server; saved only on this device / demo.'};
function labelFallback<T>(f:T):T{return f&&typeof f==='object'&&!Array.isArray(f)?{...f,...fallbackTruth}:f}
async function call<T>(path: string, body?: unknown, fallback?: T): Promise<T> {
  if (!BASE) return labelFallback(fallback) as T;
  try {
    await loadAuthToken(); const tok=getAuthToken(); const r = await fetch(`${BASE}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json', ...(tok?{authorization:`Bearer ${tok}`}:{}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as T;
  } catch { return labelFallback(fallback) as T; }
}
export const marketplaceApi = {
  practitioners: () => call('/marketplace/practitioners', undefined, [] as unknown[]),
  onboardPractitioner: (b: object) => call('/marketplace/practitioners', b, { id: 'local', status: 'pending_review' }),
  createEvent: (b: object) => call('/marketplace/events', b, { id: 'local', donation: true }),
  donate: (b: { userId?: string; eventId?: string; amountCents?: number }) =>
    call('/marketplace/donations', { amountCents: 0, ...b }, { id: 'local', status: 'pledged' }),
  shareHistory: (b: object) => call('/consent/history-share', b, { id: 'local' }),
  revokeShare: (id: string) => call(`/consent/history-share/${id}/revoke`, {}, { id, revoked: true }),
  openGate: (b: object) => call('/consent/gate/open', b, { aOpened: true, bOpened: false }),
  sosPresence: (b: object) => call('/sos/presence', b, { ok: true, status: 'preview' }),
  sosPresenceOff: () => call('/sos/presence/off', {}, { ok: true, status: 'preview' }),
  sosAlert: (b: object) => call('/sos/alerts', b, { id: 'local', status: 'matching', wave: 1, matches: [] as unknown[] }),
  sosStatus: (id: string) => call(`/sos/alerts/${id}`, undefined, { id, status: 'matching', wave: 1, matches: [] as unknown[] }),
  sosRespond: (id: string, b: object) => call(`/sos/alerts/${id}/respond`, b, { ok: true }),
  sosEscalate: (id: string) => call(`/sos/alerts/${id}/escalate`, {}, { id, status: 'matching' }),
  sosResolve: (id: string) => call(`/sos/alerts/${id}/resolve`, {}, { id, status: 'resolved' }),
  sosCancel: (id: string) => call(`/sos/alerts/${id}/cancel`, {}, { id, status: 'cancelled' }),
  warnings: (userId: string) => call(`/safety/warnings/${userId}`, undefined, [] as unknown[]),
  registerPushToken: (b: object) => call('/notifications/token', b, { ok: true }),
  analytics: (name: string, props: object = {}) => call('/analytics/events', { name, props }, { ok: true }),
};
