import { describe, expect, it } from 'vitest';
import { canJoinRoom, isSameRatingBlocked } from '@isangha/shared';

describe('API karma rules (unit parity)', () => {
  const scores = {
    understanding: 4,
    expressive: 4,
    participation: 4,
    effort: 4,
    awareness: 4,
  };

  it('exposes same-rating guard used by POST /karma', () => {
    const existing = [
      {
        raterId: 'a',
        subjectId: 'b',
        roomSessionId: 's',
        scores,
        createdAt: new Date(),
      },
    ];
    expect(
      isSameRatingBlocked(existing, {
        raterId: 'a',
        subjectId: 'b',
        roomSessionId: 's',
        scores: { ...scores },
      }),
    ).toBe(true);
  });

  it('join gate requires completed feedback', () => {
    expect(
      canJoinRoom({
        lastAttendedSessionId: 's',
        participantsBySession: { s: ['b'] },
        ratings: [],
        userId: 'a',
        targetRoomSessionId: 'next',
      }).allowed,
    ).toBe(false);
  });
});