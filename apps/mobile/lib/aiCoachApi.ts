/**
 * API-backed AiCoach client with offline fallback.
 * Set EXPO_PUBLIC_API_URL to enable; unset = pure mock (current default).
 * Every method falls back to mockAiCoach on network/timeout/shape failure —
 * the app never dead-ends. No keys in client; auth token seam below.
 */
import { mockAiCoach, type AiCoach, type CoachContext } from './aiCoach';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
const TIMEOUT_MS = 8000;
let authToken: string | null = null;
export const setAiAuthToken = (t: string | null) => { authToken = t; };

async function post<T>(path: string, body: unknown): Promise<T> {
  if (!API_URL) throw new Error('api_unconfigured');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`api_${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

const fallback = <T>(p: Promise<T>, fb: () => Promise<T>): Promise<T> => p.catch(fb);

export const apiAiCoach: AiCoach = {
  memory: (ctx) => fallback(post('/ai/coach/memory', { context: ctx }), () => mockAiCoach.memory(ctx)),
  dailyPractice: (ctx) => fallback(post('/ai/daily-practice', { context: ctx }), () => mockAiCoach.dailyPractice(ctx)),
  reflectionInsight: (ctx) => fallback(post('/ai/reflection/insight', { context: ctx }), () => mockAiCoach.reflectionInsight(ctx)),
  liveSummary: (input) => fallback(post('/ai/rooms/summary', input), () => mockAiCoach.liveSummary(input)),
  reply: (ctx: CoachContext, message: string) =>
    fallback(
      post<{ body: string; crisis: boolean }>('/ai/coach/reply', { userId: 'me', context: ctx, message }),
      () => mockAiCoach.reply(ctx, message),
    ),
};

export const aiCoachClient: AiCoach = API_URL ? apiAiCoach : mockAiCoach;
