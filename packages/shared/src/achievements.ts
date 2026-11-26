import { karmaDimensions, type KarmaDimension } from '@isangha/design-tokens';
import type { KarmaRating } from './karma';

export type AchievementId =
  | 'first_room'
  | 'streak_7'
  | 'course_complete'
  | 'feedbacks_10'
  | 'practice_complete';

export const ACHIEVEMENT_DEFINITIONS: Record<
  AchievementId,
  { title: string; description: string }
> = {
  first_room: {
    title: 'First circle',
    description: 'Attended a room to completion.',
  },
  streak_7: {
    title: '7-day streak',
    description: 'Completed practice sessions 7 days in a row.',
  },
  course_complete: {
    title: 'Scholar',
    description: 'Finished any course.',
  },
  feedbacks_10: {
    title: 'Constructive voice',
    description: 'Gave complete feedback 10 times.',
  },
  practice_complete: {
    title: 'Path complete',
    description: 'Finished a multi-day practice program.',
  },
};

export type AchievementScorePeriod = '7d' | '30d' | '1y';

function periodMs(period: AchievementScorePeriod): number {
  const day = 86_400_000;
  if (period === '7d') return 7 * day;
  if (period === '30d') return 30 * day;
  return 365 * day;
}

/** Achievement score: average peer rating received across 5 dimensions (0–5). */
export function achievementScoreFromPeerRatings(
  ratings: KarmaRating[],
  userId: string,
  period: AchievementScorePeriod,
  now = new Date(),
): number | null {
  const cutoff = now.getTime() - periodMs(period);
  const received = ratings.filter(
    (r) =>
      r.subjectId === userId &&
      r.raterId !== userId &&
      r.createdAt.getTime() >= cutoff,
  );
  if (received.length === 0) return null;

  const dimensionSums = Object.fromEntries(
    karmaDimensions.map((d) => [d, 0]),
  ) as Record<KarmaDimension, number>;

  for (const r of received) {
    for (const d of karmaDimensions) dimensionSums[d] += r.scores[d];
  }

  const dimensionAvgs = karmaDimensions.map(
    (d) => dimensionSums[d] / received.length,
  );
  const score = dimensionAvgs.reduce((a, b) => a + b, 0) / karmaDimensions.length;
  return +score.toFixed(2);
}

export function evaluateAchievements(input: {
  roomsCompleted: number;
  practiceStreak: number;
  coursesCompleted: number;
  feedbackSessionsCompleted: number;
  practicesCompleted: number;
}): AchievementId[] {
  const earned: AchievementId[] = [];
  if (input.roomsCompleted >= 1) earned.push('first_room');
  if (input.practiceStreak >= 7) earned.push('streak_7');
  if (input.coursesCompleted >= 1) earned.push('course_complete');
  if (input.feedbackSessionsCompleted >= 10) earned.push('feedbacks_10');
  if (input.practicesCompleted >= 1) earned.push('practice_complete');
  return earned;
}