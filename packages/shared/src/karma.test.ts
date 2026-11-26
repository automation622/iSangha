import { describe, expect, it } from 'vitest';
import {
  canJoinRoom,
  compareSelfVsOthers,
  isKarmaFeedbackComplete,
  isSameRatingBlocked,
  isSoulSyncBlocker,
  validateKarmaScores,
  type KarmaRating,
} from './karma';

const scores = {
  understanding: 4,
  expressive: 3,
  participation: 5,
  effort: 4,
  awareness: 3,
};

describe('validateKarmaScores', () => {
  it('accepts 0-5 integers on all dimensions', () => {
    expect(validateKarmaScores(scores)).toBe(true);
    expect(validateKarmaScores({ ...scores, understanding: 6 })).toBe(false);
  });
});

describe('karma feedback completeness', () => {
  const participants = ['u2', 'u3'];
  const session = 'room-1';
  const ratings: KarmaRating[] = [
    {
      raterId: 'u1',
      subjectId: 'u1',
      roomSessionId: session,
      scores,
      createdAt: new Date(),
    },
    {
      raterId: 'u1',
      subjectId: 'u2',
      roomSessionId: session,
      scores: { ...scores, expressive: 2 },
      createdAt: new Date(),
    },
  ];

  it('is incomplete until self and all participants rated', () => {
    expect(isKarmaFeedbackComplete(participants, ratings, 'u1', session)).toBe(
      false,
    );
    ratings.push({
      raterId: 'u1',
      subjectId: 'u3',
      roomSessionId: session,
      scores: { ...scores, effort: 2 },
      createdAt: new Date(),
    });
    expect(isKarmaFeedbackComplete(participants, ratings, 'u1', session)).toBe(
      true,
    );
  });
});

describe('canJoinRoom blocker', () => {
  it('blocks when pending karma on last session', () => {
    const result = canJoinRoom({
      lastAttendedSessionId: 's1',
      participantsBySession: { s1: ['u2'] },
      ratings: [],
      userId: 'u1',
      targetRoomSessionId: 's2',
    });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe('pending_karma');
  });

  it('allows when feedback complete', () => {
    const session = 's1';
    const ratings: KarmaRating[] = [
      { raterId: 'u1', subjectId: 'u1', roomSessionId: session, scores, createdAt: new Date() },
      { raterId: 'u1', subjectId: 'u2', roomSessionId: session, scores: { ...scores, awareness: 2 }, createdAt: new Date() },
    ];
    expect(
      canJoinRoom({
        lastAttendedSessionId: session,
        participantsBySession: { s1: ['u2'] },
        ratings,
        userId: 'u1',
        targetRoomSessionId: 's2',
      }).allowed,
    ).toBe(true);
  });
});

describe('same rating blocker', () => {
  const base: KarmaRating = {
    raterId: 'u1',
    subjectId: 'u2',
    roomSessionId: 's1',
    scores,
    createdAt: new Date(),
  };

  it('detects identical resubmission', () => {
    expect(
      isSameRatingBlocked([base], {
        raterId: 'u1',
        subjectId: 'u2',
        roomSessionId: 's1',
        scores: { ...scores },
      }),
    ).toBe(true);
  });

  it('allows changed scores', () => {
    expect(
      isSameRatingBlocked([base], {
        raterId: 'u1',
        subjectId: 'u2',
        roomSessionId: 's1',
        scores: { ...scores, effort: 2 },
      }),
    ).toBe(false);
  });
});

describe('analysis', () => {
  it('computes self vs others delta', () => {
    const now = new Date('2026-01-10');
    const ratings: KarmaRating[] = [
      {
        raterId: 'u1',
        subjectId: 'u1',
        roomSessionId: 'a',
        scores: { understanding: 5, expressive: 5, participation: 5, effort: 5, awareness: 5 },
        createdAt: new Date('2026-01-09'),
      },
      {
        raterId: 'u1',
        subjectId: 'u2',
        roomSessionId: 'a',
        scores: { understanding: 3, expressive: 3, participation: 3, effort: 3, awareness: 3 },
        createdAt: new Date('2026-01-09'),
      },
    ];
    const { delta } = compareSelfVsOthers(ratings, 'u1', '7d', now);
    expect(delta.understanding).toBe(2);
  });
});

describe('soul sync blocker', () => {
  it('blocks below minimum answers', () => {
    expect(isSoulSyncBlocker(2, 5)).toBe(true);
    expect(isSoulSyncBlocker(5, 5)).toBe(false);
  });
});