import type { KarmaLedgerEntry, KarmaRating } from '@isangha/shared';
import { KARMA_POINT_VALUES } from '@isangha/shared';

const peerScores = {
  understanding: 4,
  expressive: 4,
  participation: 4,
  effort: 5,
  awareness: 4,
} as const;

export const DEMO_ACHIEVEMENT = 4.2;
export const DEMO_KARMA_BALANCE = 349;
export const DEMO_PRACTICE_STREAK = 5;

/** Completed days on 7-Day Meditation (3/7) */
export const DEMO_COMPLETED_PRACTICE_DAYS = new Set(['p1d1', 'p1d2', 'p1d3']);

export const DEMO_COMPLETED_LESSONS = new Set(['c1l1', 'c1l2', 'c3l1', 'c3l2']);

export const DEMO_SOUL_SYNC_ANSWERS: Record<string, string> = {
  q1: 'Anxiety',
  q2: 'Listen more',
  q3: 'Evenings',
  q4: 'Important',
  q5: 'Spirituality',
  language: 'English',
  ageGroup: '25–34',
};

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

/** Peer ratings received → achievement score ≈ 4.2 */
export function buildDemoRatings(): KarmaRating[] {
  const sessions = ['session-r1', 'session-r2', 'session-r3'];
  const raters = ['u2', 'u3', 'u4'];
  return sessions.flatMap((roomSessionId, i) => [
    {
      raterId: 'u1',
      subjectId: 'u1',
      roomSessionId,
      scores: { understanding: 3, expressive: 4, participation: 3, effort: 4, awareness: 3 },
      createdAt: daysAgo(i + 1),
    },
    {
      raterId: raters[i]!,
      subjectId: 'u1',
      roomSessionId,
      scores: { ...peerScores },
      createdAt: daysAgo(i + 1),
    },
    {
      raterId: 'u1',
      subjectId: raters[i]!,
      roomSessionId,
      scores: { understanding: 4, expressive: 4, participation: 4, effort: 4, awareness: 4 },
      createdAt: daysAgo(i + 1),
    },
  ]);
}

function ledgerLine(
  id: string,
  reason: keyof typeof KARMA_POINT_VALUES,
  ref: string,
  daysBack: number,
): KarmaLedgerEntry {
  return {
    id,
    userId: 'u1',
    delta: KARMA_POINT_VALUES[reason],
    reason,
    referenceId: ref,
    createdAt: daysAgo(daysBack),
  };
}

/** Entries sum to 340 */
export function buildDemoKarmaLedger(): KarmaLedgerEntry[] {
  const entries: KarmaLedgerEntry[] = [];
  let i = 0;
  const push = (reason: keyof typeof KARMA_POINT_VALUES, ref: string, daysBack: number) => {
    entries.push(ledgerLine(`demo-${i++}`, reason, ref, daysBack));
  };
  for (let x = 0; x < 6; x++) push('feedback_complete', `s${x}`, x);
  for (let x = 0; x < 7; x++) push('room_attended', `r${x}`, x + 1);
  for (let x = 0; x < 3; x++) push('practice_day', `p1d${x + 1}`, x);
  for (let x = 0; x < 4; x++) push('lesson_complete', `c1l${x}`, x + 2);
  for (let x = 0; x < 2; x++) push('high_peer_rating', `h${x}`, x + 3);
  const balance = entries.reduce((s, e) => s + e.delta, 0);
  const adjust = DEMO_KARMA_BALANCE - balance;
  if (adjust !== 0) {
    entries.push({
      id: 'demo-adjust',
      userId: 'u1',
      delta: adjust,
      reason: 'practice_day',
      referenceId: 'welcome',
      createdAt: daysAgo(0),
    });
  }
  return entries;
}