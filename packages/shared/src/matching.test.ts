import { describe, expect, it } from 'vitest';
import {
  coreSyncFromLegacyAnswers,
  isCoreSyncComplete,
  pickBestRoom,
  scoreRoomMatch,
  type CoreSyncAnswers,
  type MatchableRoom,
} from './matching';

const answers: CoreSyncAnswers = {
  topics: ['Anxiety', 'Stress'],
  language: 'English',
  ageGroup: '25–34',
  participation: 'Listen more',
  timePref: 'Evenings',
};

const rooms: MatchableRoom[] = [
  {
    id: 'r-anx',
    title: 'Anxiety circle',
    topic: 'Anxiety',
    languages: ['English'],
    capacity: 5,
    seatsTaken: 2,
    isLive: true,
  },
  {
    id: 'r-grief',
    title: 'Grief hold',
    topic: 'Grief',
    languages: ['English'],
    capacity: 5,
    seatsTaken: 1,
    isLive: false,
    scheduledAt: 'Tonight 8pm',
  },
  {
    id: 'r-hi',
    title: 'Hindi anxiety',
    topic: 'Anxiety',
    languages: ['Hindi'],
    capacity: 5,
    seatsTaken: 1,
    isLive: true,
  },
  {
    id: 'r-full',
    title: 'Full anxiety',
    topic: 'Anxiety',
    languages: ['English'],
    capacity: 5,
    seatsTaken: 5,
    isLive: true,
  },
];

describe('scoreRoomMatch', () => {
  it('scores topic + language matches with a readable why', () => {
    const m = scoreRoomMatch(answers, rooms[0]!);
    expect(m.eligible).toBe(true);
    expect(m.percent).toBeGreaterThanOrEqual(70);
    expect(m.why).toMatch(/% match/i);
  });

  it('filters out language mismatch', () => {
    const m = scoreRoomMatch(answers, rooms[2]!);
    expect(m.eligible).toBe(false);
    expect(m.reason).toBe('language');
  });

  it('marks full rooms ineligible', () => {
    const m = scoreRoomMatch(answers, rooms[3]!);
    expect(m.eligible).toBe(false);
    expect(m.reason).toBe('full');
  });

  it('filters by age group when room restricts', () => {
    const room: MatchableRoom = {
      ...rooms[0]!,
      id: 'r-age',
      ageGroups: ['55+'],
    };
    const m = scoreRoomMatch(answers, room);
    expect(m.eligible).toBe(false);
    expect(m.reason).toBe('age');
  });
});

describe('pickBestRoom', () => {
  it('picks highest match with a free seat', () => {
    const best = pickBestRoom(answers, rooms);
    expect(best?.room.id).toBe('r-anx');
    expect(best?.match.percent).toBeGreaterThan(50);
  });

  it('skips full rooms even if topic matches', () => {
    const onlyFull = rooms.filter((r) => r.id === 'r-full' || r.id === 'r-grief');
    const best = pickBestRoom(answers, onlyFull);
    expect(best?.room.id).toBe('r-grief');
  });
});

describe('isCoreSyncComplete', () => {
  it('requires topics, language, age, participation', () => {
    expect(isCoreSyncComplete(answers)).toBe(true);
    expect(isCoreSyncComplete({ ...answers, topics: [] })).toBe(false);
    expect(isCoreSyncComplete({ topics: ['Anxiety'], language: 'English' })).toBe(false);
  });
});

describe('coreSyncFromLegacyAnswers', () => {
  it('maps soul-sync q fields', () => {
    const mapped = coreSyncFromLegacyAnswers({
      q1: 'Anxiety, Stress',
      q2: 'Share',
      q6: 'English',
      q7: '25–34',
    });
    expect(mapped.topics).toEqual(['Anxiety', 'Stress']);
    expect(mapped.language).toBe('English');
    expect(isCoreSyncComplete(mapped)).toBe(true);
  });

  it('does not invent language/age before those questions are answered', () => {
    const mapped = coreSyncFromLegacyAnswers({ q1: 'Anxiety', q2: 'Listen more' });
    expect(mapped.language).toBe('');
    expect(mapped.ageGroup).toBe('');
    expect(isCoreSyncComplete(mapped)).toBe(false);
  });
});
