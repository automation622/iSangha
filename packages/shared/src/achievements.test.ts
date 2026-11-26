import { describe, expect, it } from 'vitest';
import {
  achievementScoreFromPeerRatings,
  evaluateAchievements,
} from './achievements';

describe('achievements', () => {
  it('computes peer achievement score', () => {
    const score = achievementScoreFromPeerRatings(
      [
        {
          raterId: 'u2',
          subjectId: 'u1',
          roomSessionId: 's',
          scores: {
            understanding: 4,
            expressive: 4,
            participation: 4,
            effort: 4,
            awareness: 4,
          },
          createdAt: new Date(),
        },
      ],
      'u1',
      '7d',
    );
    expect(score).toBe(4);
  });

  it('unlocks badges from milestones', () => {
    expect(
      evaluateAchievements({
        roomsCompleted: 1,
        practiceStreak: 7,
        coursesCompleted: 0,
        feedbackSessionsCompleted: 10,
        practicesCompleted: 0,
      }),
    ).toEqual(['first_room', 'streak_7', 'feedbacks_10']);
  });
});