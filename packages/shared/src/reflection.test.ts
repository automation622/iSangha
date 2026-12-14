import { describe, expect, it } from 'vitest';
import {
  isJoinBlockedByReflection,
  isReflectionComplete,
  remainingReflectionSubjects,
  reflectionSubjects,
} from './reflection';

describe('reflection gate (D12)', () => {
  const sessionId = 's1';
  const raterId = 'me';
  const participantIds = ['me', 'a', 'b'];

  it('requires self + each co-participant', () => {
    expect(reflectionSubjects(participantIds, raterId)).toEqual(['me', 'a', 'b']);
  });

  it('is incomplete until every subject has a quick tap', () => {
    expect(
      isReflectionComplete({
        sessionId,
        raterId,
        participantIds,
        reflections: [{ sessionId, raterId, subjectId: 'me', quick: 'okay' }],
      }),
    ).toBe(false);

    expect(
      isReflectionComplete({
        sessionId,
        raterId,
        participantIds,
        reflections: [
          { sessionId, raterId, subjectId: 'me', quick: 'felt_safe' },
          { sessionId, raterId, subjectId: 'a', quick: 'okay' },
          { sessionId, raterId, subjectId: 'b', quick: 'concern' },
        ],
      }),
    ).toBe(true);
  });

  it('blocks join while pending reflection is incomplete', () => {
    expect(
      isJoinBlockedByReflection({
        pendingSessionId: sessionId,
        raterId,
        participantIds,
        reflections: [],
      }),
    ).toBe(true);

    expect(
      isJoinBlockedByReflection({
        pendingSessionId: null,
        raterId,
        participantIds,
        reflections: [],
      }),
    ).toBe(false);

    expect(
      isJoinBlockedByReflection({
        pendingSessionId: sessionId,
        raterId,
        participantIds,
        reflections: [
          { sessionId, raterId, subjectId: 'me', quick: 'okay' },
          { sessionId, raterId, subjectId: 'a', quick: 'okay' },
          { sessionId, raterId, subjectId: 'b', quick: 'okay' },
        ],
      }),
    ).toBe(false);
  });

  it('lists remaining subjects', () => {
    expect(
      remainingReflectionSubjects({
        sessionId,
        raterId,
        participantIds,
        reflections: [{ sessionId, raterId, subjectId: 'a', quick: 'okay' }],
      }),
    ).toEqual(['me', 'b']);
  });
});
