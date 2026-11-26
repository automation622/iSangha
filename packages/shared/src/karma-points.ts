export type KarmaPointReason =
  | 'feedback_complete'
  | 'room_attended'
  | 'practice_day'
  | 'lesson_complete'
  | 'high_peer_rating';

export const KARMA_POINT_VALUES: Record<KarmaPointReason, number> = {
  feedback_complete: 25,
  room_attended: 15,
  practice_day: 10,
  lesson_complete: 12,
  high_peer_rating: 8,
};

export type KarmaLedgerEntry = {
  id: string;
  userId: string;
  delta: number;
  reason: KarmaPointReason;
  referenceId?: string;
  createdAt: Date;
};

export function ledgerBalance(entries: KarmaLedgerEntry[]): number {
  return entries.reduce((sum, e) => sum + e.delta, 0);
}

export function peerAverageScore(ratings: {
  understanding: number;
  expressive: number;
  participation: number;
  effort: number;
  awareness: number;
}): number {
  const vals = [
    ratings.understanding,
    ratings.expressive,
    ratings.participation,
    ratings.effort,
    ratings.awareness,
  ];
  return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2);
}

export function qualifiesHighPeerRating(average: number, threshold = 4.0): boolean {
  return average >= threshold;
}