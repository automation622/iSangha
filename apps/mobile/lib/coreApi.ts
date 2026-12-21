/**
 * Real-layer B client: OTP auth, rooms, feeds/reflection, LiveKit token,
 * signed media upload. Enabled by EXPO_PUBLIC_API_URL; every call falls
 * back locally offline/on error so UI never dead-ends.
 */
import { safeGetItem, safeSetItem, safeRemoveItem } from './safeStorage';

const BASE = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
const TOKEN_KEY = 'isangha-auth-token-v1';
let token: string | null = null;

export const coreApiEnabled = () => Boolean(BASE);
export async function loadAuthToken(): Promise<string | null> {
  token = await safeGetItem(TOKEN_KEY);
  return token;
}
export async function setAuthToken(t: string | null): Promise<void> {
  token = t;
  if (t) await safeSetItem(TOKEN_KEY, t); else await safeRemoveItem(TOKEN_KEY);
}
export const getAuthToken = () => token;

export const fallbackTruth={persisted:false,source:'local-fallback',truth:'Not sent to server; saved only on this device / demo.'};
function labelFallback<T>(f:T):T{return f&&typeof f==='object'&&!Array.isArray(f)?{...f,...fallbackTruth}:f}
async function call<T>(method: string, path: string, body?: unknown, fallback?: T): Promise<T> {
  if (!BASE) return labelFallback(fallback) as T;
  try {
    if (!token) await loadAuthToken();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(`${BASE}${path}`, { method, signal: ctrl.signal,
      headers: { 'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body) });
    clearTimeout(timer);
    if (!r.ok) throw new Error(String(r.status));
    return (await r.json()) as T;
  } catch { return labelFallback(fallback) as T; }
}

export interface SignedUpload { assetId: string; key: string; uploadUrl: string;
  publicUrl: string; method: string; headers: Record<string, string>; provider: string }

export const coreApi = {
  requestOtp: (destination: string, displayName?: string) =>
    call('POST', '/auth/otp/request', { destination, displayName },
      { ok: true, sent: false, expiresInSec: 600 } as { ok: boolean; sent: boolean; devCode?: string }),
  verifyOtp: async (destination: string, code: string, displayName?: string) => {
    const r = await call('POST', '/auth/otp/verify', { destination, code, displayName },
      null as null | { token: string; user: { id: string; displayName: string } });
    if (r?.token) await setAuthToken(r.token);
    return r;
  },
  me: () => call('GET', '/auth/me', undefined, null as null | { id: string; displayName?: string }),
  createRoom: (b: object) => call('POST', '/rooms', b, { id: 'local' }),
  getRoom: (id: string) => call('GET', `/rooms/${encodeURIComponent(id)}`, undefined, null),
  updateRoom: (id: string, b: object) => call('PATCH', `/rooms/${encodeURIComponent(id)}`, b, { id }),
  deleteRoom: (id: string) => call('DELETE', `/rooms/${encodeURIComponent(id)}`, undefined, { ok: true }),
  joinRoom: (id: string, userId?: string) =>
    call('POST', `/rooms/${encodeURIComponent(id)}/join`, { userId }, { ok: true, waitlisted: false }),
  leaveRoom: (id: string, userId?: string) =>
    call('POST', `/rooms/${encodeURIComponent(id)}/leave`, { userId }, { ok: true }),
  liveKitToken: (roomId: string, identity: string, name?: string) =>
    call('POST', `/rooms/${encodeURIComponent(roomId)}/livekit-token`, { identity, name },
      null as null | { token: string; url: string }),
  createPost: (b: object) => call('POST', '/feeds/posts', b, { id: 'local' }),
  listPosts: (topic?: string) =>
    call('GET', `/feeds/posts${topic ? `?topic=${encodeURIComponent(topic)}` : ''}`, undefined, [] as unknown[]),
  updatePost: (id: string, b: object) => call('PATCH', `/feeds/posts/${id}`, b, { id }),
  deletePost: (id: string) => call('DELETE', `/feeds/posts/${id}`, undefined, { ok: true }),
  appreciate: (id: string, userId?: string) =>
    call('POST', `/feeds/posts/${id}/appreciate`, { userId }, { appreciated: true }),
  savePost: (id: string, userId?: string) =>
    call('POST', `/feeds/posts/${id}/save`, { userId }, { saved: true }),
  reply: (id: string, body: string, authorId?: string) =>
    call('POST', `/feeds/posts/${id}/replies`, { body, authorId }, { id: 'local', body }),
  replies: (id: string) => call('GET', `/feeds/posts/${id}/replies`, undefined, [] as unknown[]),
  reportPost: (id: string, reason?: string) =>
    call('POST', `/feeds/posts/${id}/report`, { reason }, { ok: true }),
  signUpload: (filename: string, contentType: string, kind: 'photo' | 'voice' | 'video' = 'photo') =>
    call('POST', '/media/sign-upload', { filename, contentType, kind }, null as SignedUpload | null),
  /** Sign then PUT bytes; returns publicUrl or null (caller keeps local URI). */
  uploadMedia: async (filename: string, contentType: string,
      data: Blob | ArrayBuffer, kind: 'photo' | 'voice' | 'video' = 'photo') => {
    const signed = await coreApi.signUpload(filename, contentType, kind);
    if (!signed || !BASE) return null;
    try {
      const url = signed.uploadUrl.startsWith('http') ? signed.uploadUrl : `${BASE}${signed.uploadUrl}`;
      const r = await fetch(url, { method: 'PUT', headers: signed.headers, body: data as BodyInit });
      return r.ok ? signed.publicUrl : null;
    } catch { return null; }
  },
};
