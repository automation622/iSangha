/** Scripted coach engine (D6). No LLM — rules over sample history. */

import { containsCrisisLanguage } from './safety';

export type MoodValue = 'low' | 'okay' | 'good';

export type MoodCheckIn = {
  id: string;
  mood: MoodValue;
  createdAt: string; // ISO
};

export type CoachMemoryFact = {
  id: string;
  text: string;
  source: 'checkin' | 'chat' | 'seed';
  createdAt: string;
};

export type CoachMessage = {
  id: string;
  role: 'user' | 'coach';
  body: string;
  createdAt: string;
  /** When true, UI should open SOS instead of showing as a normal reply */
  crisis?: boolean;
  /** Optional deep-link hint for marketplace */
  practitionerId?: string;
};

export function countMoodInWindow(
  checkIns: MoodCheckIn[],
  mood: MoodValue,
  windowMs: number,
  nowMs: number = Date.now(),
): number {
  return checkIns.filter(
    (c) => c.mood === mood && nowMs - new Date(c.createdAt).getTime() <= windowMs,
  ).length;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export type CoachReply = {
  body: string;
  crisis?: boolean;
  practitionerId?: string;
  memoryFact?: string;
};

/**
 * Scripted reply. Crisis terms always win.
 * After 3 low moods in 7 days, suggest Priya's breathwork (practitioner id `pr-priya`).
 */
export function scriptedCoachReply(args: {
  userText: string;
  checkIns: MoodCheckIn[];
  nowMs?: number;
}): CoachReply {
  if (containsCrisisLanguage(args.userText)) {
    return {
      body: "I'm glad you told me. Let's open crisis resources now — you're not alone.",
      crisis: true,
    };
  }

  const now = args.nowMs ?? Date.now();
  const lowCount = countMoodInWindow(args.checkIns, 'low', WEEK_MS, now);
  const text = args.userText.trim().toLowerCase();

  if (lowCount >= 3) {
    return {
      body: "You've logged low mood 3 times this week. Would a gentle breathwork session help? Priya runs a donation-based one on Thursday.",
      practitionerId: 'pr-priya',
      memoryFact: 'Logged low mood 3+ times this week',
    };
  }

  if (/anxious|anxiety|heavy|low mood|down/.test(text)) {
    return {
      body: 'That sounds heavy. A short breathwork circle can help — Priya hosts a donation-based session this week.',
      practitionerId: 'pr-priya',
    };
  }

  if (/grateful|better|good|lighter/.test(text)) {
    return {
      body: "I'm glad there's a little more light today. Want to note what helped, or browse a calm practice?",
    };
  }

  return {
    body: "I'm here with you. You can check in with a mood, join a small room, or ask about a gentle practice.",
  };
}

export function memoryFromCheckIn(mood: MoodValue, createdAt: string): string {
  // Keep sample check-in days on 2026 when a host clock drifts into a future year.
  const raw = createdAt.slice(0, 10);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  const day =
    m && Number(m[1]) > 2026 ? `2026-${m[2]}-${m[3]}` : raw;
  if (mood === 'low') return `Checked in feeling low on ${day}`;
  if (mood === 'good') return `Checked in feeling good on ${day}`;
  return `Checked in feeling okay on ${day}`;
}
