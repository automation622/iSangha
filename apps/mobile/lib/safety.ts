import { safeGetItem, safeSetItem } from './safeStorage';

/**
 * Safety layer: crisis routing first, kind moderation second.
 * Text classifier is a local seam — server AI moderation (voice + text)
 * plugs in behind classifyMessage without screen changes. Zero bullying:
 * warning 1 → 2 → 3 → removal, always with a chance to rephrase.
 */
export const CRISIS_RESOURCES = [
  { label: 'Tele-MANAS (India, 24×7)', value: '14416', href: 'tel:14416' },
  { label: 'Emergency (India)', value: '112', href: 'tel:112' },
  { label: 'Find a helpline worldwide', value: 'findahelpline.org', href: 'https://findahelpline.org' },
] as const;

const CRISIS = /\b(suicid\w*|kill myself|end my life|self.?harm\w*|hurt myself|want to die|no reason to live)\b/i;
const ABUSE = /\b(idiot|stupid|loser|shut up|hate you|worthless|pathetic|ugly|freak)\b/i;
const SPAM = /(https?:\/\/\S+.*){3,}|(buy now|free money|crypto giveaway|click here)/i;

export type SafetyVerdict =
  | { kind: 'ok' }
  | { kind: 'crisis'; message: string }
  | { kind: 'held'; reason: 'unkind' | 'spam'; message: string };

export function classifyMessage(text: string): SafetyVerdict {
  if (CRISIS.test(text)) return { kind: 'crisis', message: 'I am really glad you told us. You deserve a person right now, not just an app — please reach out below, or tap SOS for people nearby.' };
  if (ABUSE.test(text)) return { kind: 'held', reason: 'unkind', message: 'That landed a little sharp, so we held it. Want to say it more gently? Everyone here is carrying something.' };
  if (SPAM.test(text)) return { kind: 'held', reason: 'spam', message: 'That looked like promotion, so we held it. This space stays free of selling.' };
  return { kind: 'ok' };
}
export const isCrisisText = (t: string) => CRISIS.test(t);

export type WarningLevel = 0 | 1 | 2 | 3;
export interface WarningState { level: WarningLevel; updatedAt: string; history: { level: WarningLevel; reason: string; at: string }[] }
const KEY = 'isangha-warnings-v1';
export async function getWarningState(): Promise<WarningState> {
  try { const raw = await safeGetItem(KEY); if (raw) return JSON.parse(raw); } catch { /* fall through */ }
  return { level: 0, updatedAt: new Date(0).toISOString(), history: [] };
}
/** Escalate one step. Level 3 = removed from rooms; copy stays dignified. */
export async function recordWarning(reason: string): Promise<WarningState> {
  const s = await getWarningState();
  const level = Math.min(3, s.level + 1) as WarningLevel;
  const next: WarningState = { level, updatedAt: new Date().toISOString(), history: [...s.history, { level, reason, at: new Date().toISOString() }] };
  await safeSetItem(KEY, JSON.stringify(next)); return next;
}
export const WARNING_COPY: Record<WarningLevel, { title: string; body: string }> = {
  0: { title: 'A kind space', body: 'Rooms are AI-monitored for kindness. Treat people as you would a guest in your home.' },
  1: { title: 'A gentle warning (1 of 3)', body: 'Something you said may have hurt someone. Please slow down and choose kinder words.' },
  2: { title: 'Second warning (2 of 3)', body: 'Your mic may be muted in rooms for a while. One more and you will be removed to keep others safe.' },
  3: { title: 'Removed for safety', body: 'You have been removed from rooms after three warnings. Support is still here for you — reach out any time.' },
};
