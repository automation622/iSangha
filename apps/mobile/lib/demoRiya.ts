import type { MoodCheckIn } from '@isangha/shared';

/** Alias shown in rooms / reflections for the Riya walkthrough. */
export const RIYA_DISPLAY_NAME = 'quiet-river';

/**
 * Core Sync + optional Soul Sync fields for the Riya demo persona.
 * Required for join gate: topics (q1), participation (q2), language, ageGroup.
 */
export const RIYA_SOUL_SYNC_ANSWERS: Record<string, string> = {
  q1: 'Anxiety',
  q2: 'Listen more',
  q3: 'Evenings',
  q4: 'Important',
  q5: 'Spirituality',
  language: 'English',
  ageGroup: '25–34',
};

/** Live anxiety circle that already includes Sam (u4). */
export const RIYA_POST_CALL_ROOM_ID = 'r1';

export const RIYA_POST_CALL_SESSION_ID = 'session-riya-demo';

/** Peers for post-call reflection — must include Diego Alvarez (u4). */
export const RIYA_POST_CALL_PARTICIPANTS = ['u2', 'u3', 'u5', 'u4'] as const;

/** Optional light coach seed: a single okay check-in from earlier today. */
export function buildRiyaCoachCheckIns(): MoodCheckIn[] {
  return [
    {
      id: 'mood-riya-seed',
      mood: 'okay',
      createdAt: new Date().toISOString(),
    },
  ];
}
