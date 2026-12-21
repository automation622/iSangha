/**
 * Marketplace/consent/SOS/warnings client seam. Enabled by
 * EXPO_PUBLIC_API_URL; every call falls back to local mock result
 * offline/on error so UI never dead-ends. Donation $0 always valid.
 */
const BASE = process.env.EXPO_PUBLIC_API_URL;
async function call<T>(path: string, body?: unknown, fallback?: T): Promise<T> {
  if (!BASE) return fallback as T;
  try {
    const r = await fetch(`${BASE}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as T;
  } catch { return fallback as T; }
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
  sosAlert: (b: object) => call('/sos/alerts', b, { id: 'local', status: 'open' }),
  sosRespond: (id: string, b: object) => call(`/sos/alerts/${id}/respond`, b, { ok: true }),
  sosResolve: (id: string) => call(`/sos/alerts/${id}/resolve`, {}, { id, status: 'resolved' }),
  warnings: (userId: string) => call(`/safety/warnings/${userId}`, undefined, [] as unknown[]),
  registerPushToken: (b: object) => call('/notifications/token', b, { ok: true }),
  analytics: (name: string, props: object = {}) => call('/analytics/events', { name, props }, { ok: true }),
};
