import {
  karmaDimensions,
  type KarmaDimension,
} from '@isangha/design-tokens';

export type KarmaScores = Record<KarmaDimension, number>;

export type KarmaRating = {
  raterId: string;
  subjectId: string;
  roomSessionId: string;
  scores: KarmaScores;
  createdAt: Date;
};

const MIN_SCORE = 0;
const MAX_SCORE = 5;

export function validateKarmaScore(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_SCORE && value <= MAX_SCORE;
}

export function validateKarmaScores(scores: Partial<KarmaScores>): scores is KarmaScores {
  return karmaDimensions.every((d) => {
    const v = scores[d];
    return v !== undefined && validateKarmaScore(v);
  });
}

export function isKarmaFeedbackComplete(
  participants: string[],
  ratings: KarmaRating[],
  raterId: string,
  roomSessionId: string,
): boolean {
  const forSession = ratings.filter(
    (r) => r.raterId === raterId && r.roomSessionId === roomSessionId,
  );
  const ratedIds = new Set(forSession.map((r) => r.subjectId));
  const required = [...participants, raterId];
  return required.every((id) => ratedIds.has(id));
}

export function hasPendingKarmaForRoom(
  ratings: KarmaRating[],
  userId: string,
  pendingRoomSessionId: string | null,
): boolean {
  if (!pendingRoomSessionId) return false;
  return ratings.some(
    (r) =>
      r.raterId === userId &&
      r.roomSessionId === pendingRoomSessionId &&
      !validateKarmaScores(r.scores),
  );
}

/** Block joining a new room when feedback for the last attended session is incomplete. */
export function canJoinRoom(args: {
  lastAttendedSessionId: string | null;
  participantsBySession: Record<string, string[]>;
  ratings: KarmaRating[];
  userId: string;
  targetRoomSessionId: string;
}): { allowed: boolean; reason?: 'pending_karma' | 'same_rating' } {
  const { lastAttendedSessionId, participantsBySession, ratings, userId } =
    args;

  if (lastAttendedSessionId) {
    const participants = participantsBySession[lastAttendedSessionId] ?? [];
  const complete = isKarmaFeedbackComplete(
      participants,
      ratings,
      userId,
      lastAttendedSessionId,
    );
    if (!complete) {
      return { allowed: false, reason: 'pending_karma' };
    }
  }

  return { allowed: true };
}

/** Same-rating blocker: duplicate score vector for same session + subject as a prior submit. */
export function isSameRatingBlocked(
  existing: KarmaRating[],
  next: Omit<KarmaRating, 'createdAt'>,
): boolean {
  return existing.some(
    (r) =>
      r.raterId === next.raterId &&
      r.roomSessionId === next.roomSessionId &&
      r.subjectId === next.subjectId &&
      karmaDimensions.every((d) => r.scores[d] === next.scores[d]),
  );
}

export type KarmaAnalysisPeriod = '7d' | '30d' | '1y';

export function periodToMs(period: KarmaAnalysisPeriod): number {
  const day = 86_400_000;
  switch (period) {
    case '7d':
      return 7 * day;
    case '30d':
      return 30 * day;
    case '1y':
      return 365 * day;
  }
}

export function compareSelfVsOthers(
  ratings: KarmaRating[],
  userId: string,
  period: KarmaAnalysisPeriod,
  now: Date = new Date(),
): {
  selfAverage: Partial<KarmaScores>;
  othersAverage: Partial<KarmaScores>;
  delta: Partial<Record<KarmaDimension, number>>;
} {
  const cutoff = now.getTime() - periodToMs(period);
  const inPeriod = ratings.filter((r) => r.createdAt.getTime() >= cutoff);

  const selfRatings = inPeriod.filter(
    (r) => r.raterId === userId && r.subjectId === userId,
  );
  const othersRatings = inPeriod.filter(
    (r) => r.raterId === userId && r.subjectId !== userId,
  );

  const avg = (list: KarmaRating[], pick: (r: KarmaRating) => KarmaScores) => {
    if (list.length === 0) return {} as Partial<KarmaScores>;
    const sums = Object.fromEntries(
      karmaDimensions.map((d) => [d, 0]),
    ) as KarmaScores;
    for (const r of list) {
      const s = pick(r);
      for (const d of karmaDimensions) sums[d] += s[d];
    }
    return Object.fromEntries(
      karmaDimensions.map((d) => [d, sums[d] / list.length]),
    ) as Partial<KarmaScores>;
  };

  const selfAverage = avg(selfRatings, (r) => r.scores);
  const othersAverage = avg(othersRatings, (r) => r.scores);
  const delta: Partial<Record<KarmaDimension, number>> = {};
  for (const d of karmaDimensions) {
    if (selfAverage[d] !== undefined && othersAverage[d] !== undefined) {
      delta[d] = +(selfAverage[d]! - othersAverage[d]!).toFixed(2);
    }
  }
  return { selfAverage, othersAverage, delta };
}

export function soulSyncCompletionPercent(answered: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((answered / total) * 100));
}

export function isSoulSyncBlocker(answered: number, minimumRequired: number): boolean {
  return answered < minimumRequired;
}