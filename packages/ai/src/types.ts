export type AiAdapter = {
  embed(texts: string[]): Promise<number[][]>;
  chat(system: string, user: string): Promise<string>;
};

export type GuardrailResult = {
  allowed: boolean;
  holdForReview?: boolean;
  crisisDetected?: boolean;
  reasons: string[];
  sanitizedText?: string;
};

export type MatchRecommendation = {
  roomId: string;
  title: string;
  compatibilityPercent: number;
  explanation: string;
};

export type GuideMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type MoodLevel = 'calm' | 'okay' | 'stressed' | 'low' | 'energized';

export const SOUL_SYNC_MATCH_GATE = 60;