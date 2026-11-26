import {
  AiService,
  createMockAdapter,
  type GuideMessage,
  type MatchRecommendation,
  type MoodLevel,
} from '@isangha/ai';

/** Client-side AI (mock by default). Point EXPO_PUBLIC_API_URL at the server for live routes. */
export const aiService = new AiService({ adapter: createMockAdapter() });

export type { GuideMessage, MatchRecommendation, MoodLevel };

export function getApiBase() {
  return process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:43121';
}

export async function fetchAi<T>(path: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${getApiBase()}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}