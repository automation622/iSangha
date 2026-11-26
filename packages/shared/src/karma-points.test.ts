import { describe, expect, it } from 'vitest';
import {
  KARMA_POINT_VALUES,
  ledgerBalance,
  peerAverageScore,
  qualifiesHighPeerRating,
} from './karma-points';

describe('karma points', () => {
  it('sums ledger', () => {
    expect(
      ledgerBalance([
        {
          id: '1',
          userId: 'u',
          delta: 25,
          reason: 'feedback_complete',
          createdAt: new Date(),
        },
        {
          id: '2',
          userId: 'u',
          delta: 10,
          reason: 'practice_day',
          createdAt: new Date(),
        },
      ]),
    ).toBe(35);
  });

  it('uses fixed earn values', () => {
    expect(KARMA_POINT_VALUES.lesson_complete).toBe(12);
  });

  it('detects high peer average', () => {
    const avg = peerAverageScore({
      understanding: 4,
      expressive: 4,
      participation: 5,
      effort: 4,
      awareness: 4,
    });
    expect(qualifiesHighPeerRating(avg)).toBe(true);
    expect(qualifiesHighPeerRating(3.2)).toBe(false);
  });
});