import { safeGetItem, safeSetItem } from './safeStorage';
import type { ReflectionMood, ReflectionTopic } from './reflectionFeed';

/**
 * Private reflection journal: entries stay on this device, never posted
 * unless the person explicitly shares one to a topic feed. Prompts are a
 * library to browse (no daily ritual, no streak, no guilt).
 */
export interface JournalEntry {
  id: string; text: string; mood: ReflectionMood | null;
  topic: ReflectionTopic | null; createdAt: string; sharedPostId: string | null;
}
const KEY = 'isangha-journal-v1';
export const REFLECTION_PROMPTS: { id: string; topic: ReflectionTopic; text: string }[] = [
  { id: 'p1', topic: 'Gratitude', text: 'Who made today a little lighter, even in a small way?' },
  { id: 'p2', topic: 'Anxiety', text: 'What is actually in your hands right now, and what can wait?' },
  { id: 'p3', topic: 'Grief', text: 'What do you wish you could say to them today?' },
  { id: 'p4', topic: 'Sleep', text: 'What can you put down before sleep, just for tonight?' },
  { id: 'p5', topic: 'Breathwork', text: 'Where does your body feel tight, and what softens it?' },
  { id: 'p6', topic: 'Loneliness', text: 'When did you last feel truly heard? What made it so?' },
  { id: 'p7', topic: 'Burnout', text: 'What would rest look like if nobody was watching?' },
  { id: 'p8', topic: 'Kindness', text: 'What kind thing could you offer yourself first?' },
  { id: 'p9', topic: 'Gratitude', text: 'Name one ordinary thing that quietly worked today.' },
  { id: 'p10', topic: 'Anxiety', text: 'If a friend felt this, what would you say to them?' },
];
export const promptsForTopic = (t: ReflectionTopic | null) =>
  t ? REFLECTION_PROMPTS.filter((p) => p.topic === t) : REFLECTION_PROMPTS;

async function load(): Promise<JournalEntry[]> {
  try { const raw = await safeGetItem(KEY); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
export async function listJournal(): Promise<JournalEntry[]> { return load(); }
export async function addJournalEntry(input: { text: string; mood: ReflectionMood | null; topic: ReflectionTopic | null }): Promise<JournalEntry | null> {
  if (!input.text.trim()) return null;
  const entry: JournalEntry = { id: `je-${Date.now()}`, text: input.text.trim().slice(0, 2000), mood: input.mood, topic: input.topic, createdAt: new Date().toISOString(), sharedPostId: null };
  await safeSetItem(KEY, JSON.stringify([entry, ...(await load())].slice(0, 500)));
  return entry;
}
export async function deleteJournalEntry(id: string) {
  await safeSetItem(KEY, JSON.stringify((await load()).filter((e) => e.id !== id)));
}
export async function markJournalShared(id: string, postId: string) {
  await safeSetItem(KEY, JSON.stringify((await load()).map((e) => e.id === id ? { ...e, sharedPostId: postId } : e)));
}
/** Gentle stats only — counts of care, never streaks or scores. */
export function journalStats(entries: JournalEntry[]) {
  const moods = new Map<string, number>();
  entries.forEach((e) => { if (e.mood) moods.set(e.mood, (moods.get(e.mood) ?? 0) + 1); });
  return { total: entries.length, shared: entries.filter((e) => e.sharedPostId).length, topMood: [...moods].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null };
}
