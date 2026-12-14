import { describe, expect, it } from 'vitest';
import { countMoodInWindow, scriptedCoachReply, type MoodCheckIn } from './coach';

const weekAgo = Date.now() - 2 * 24 * 60 * 60 * 1000;

function checkIns(n: number): MoodCheckIn[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `c${i}`,
    mood: 'low' as const,
    createdAt: new Date(weekAgo + i * 1000).toISOString(),
  }));
}

describe('scriptedCoachReply', () => {
  it('routes crisis language to SOS', () => {
    const r = scriptedCoachReply({ userText: 'I want to hurt myself', checkIns: [] });
    expect(r.crisis).toBe(true);
    expect(r.body.toLowerCase()).toMatch(/crisis|alone/);
  });

  it('suggests Priya after 3 low moods this week', () => {
    const r = scriptedCoachReply({ userText: 'still heavy', checkIns: checkIns(3) });
    expect(r.practitionerId).toBe('pr-priya');
    expect(r.body).toMatch(/3 times this week/i);
  });

  it('counts moods in window', () => {
    expect(countMoodInWindow(checkIns(3), 'low', 7 * 24 * 60 * 60 * 1000)).toBe(3);
  });
});
