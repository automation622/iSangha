export type PracticeProgram = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  days: { id: string; dayIndex: number; title: string; durationMinutes: number; guidanceText: string }[];
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  lessons: { id: string; module: string; title: string; contentType: string; body: string; minutes: number }[];
};

export const seedPracticePrograms: PracticeProgram[] = [
  {
    id: 'p1',
    slug: '7-day-meditation',
    title: '7-Day Meditation',
    subtitle: 'Daily sits for beginners',
    days: Array.from({ length: 7 }, (_, i) => ({
      id: `p1d${i + 1}`,
      dayIndex: i + 1,
      title: `Day ${i + 1}`,
      durationMinutes: 10 + (i % 3),
      guidanceText: 'Follow your breath. Return gently when the mind wanders.',
    })),
  },
  {
    id: 'p2',
    slug: 'startup-practice',
    title: 'Startup Practice',
    subtitle: 'For founders carrying a lot',
    days: Array.from({ length: 5 }, (_, i) => ({
      id: `p2d${i + 1}`,
      dayIndex: i + 1,
      title: `Founder day ${i + 1}`,
      durationMinutes: 8,
      guidanceText: 'Pause before reacting. One breath, then respond.',
    })),
  },
  {
    id: 'p3',
    slug: 'breath-basics',
    title: 'Breath Basics',
    subtitle: 'Five days of gentle breath practice',
    days: Array.from({ length: 5 }, (_, i) => ({
      id: `p3d${i + 1}`,
      dayIndex: i + 1,
      title: `Breath ${i + 1}`,
      durationMinutes: 8,
      guidanceText: 'Inhale 4, exhale 6. Soften the shoulders.',
    })),
  },
  {
    id: 'p4',
    slug: 'evening-wind-down',
    title: 'Evening Wind-Down',
    subtitle: '3 nights of release',
    days: Array.from({ length: 3 }, (_, i) => ({
      id: `p4d${i + 1}`,
      dayIndex: i + 1,
      title: `Night ${i + 1}`,
      durationMinutes: 12,
      guidanceText: 'Release the day. Let the exhale be longer than the inhale.',
    })),
  },
];

export const seedCourses: Course[] = [
  {
    id: 'c1',
    slug: 'mindful-communication',
    title: 'Mindful Communication',
    summary: 'Listen deeply and speak with clarity.',
    lessons: [
      { id: 'c1l1', module: 'Foundations', title: 'Pause before speaking', contentType: 'text', body: 'Take one breath before you respond.', minutes: 3 },
      { id: 'c1l2', module: 'Foundations', title: 'Reflective listening', contentType: 'text', body: 'Mirror emotion in one sentence.', minutes: 3 },
      { id: 'c1l3', module: 'Practice', title: 'Difficult conversations', contentType: 'text', body: 'Name shared intent first.', minutes: 3 },
    ],
  },
  {
    id: 'c2',
    slug: 'founders-calm',
    title: "Founder's Calm",
    summary: 'Steadier days, even when work feels heavy.',
    lessons: [
      { id: 'c2l1', module: 'Body', title: 'Window of tolerance', contentType: 'text', body: 'Notice early signs of overwhelm.', minutes: 4 },
      { id: 'c2l2', module: 'Body', title: 'Micro-resets', contentType: 'text', body: '60-second breath between meetings.', minutes: 3 },
    ],
  },
  {
    id: 'c3',
    slug: 'community-facilitation',
    title: 'Community Facilitation',
    summary: 'Hold space in sangha rooms.',
    lessons: [
      { id: 'c3l1', module: 'Hosting', title: 'Welcome script', contentType: 'text', body: 'Safety, confidentiality, timing.', minutes: 4 },
      { id: 'c3l2', module: 'Hosting', title: 'Balanced voices', contentType: 'text', body: 'Invite quiet members gently.', minutes: 4 },
    ],
  },
];

export const HELPLINES = [
  { country: 'India', code: 'IN', number: '9152987821', label: 'Vandrevala Foundation' },
  { country: 'United States', code: 'US', number: '988', label: 'Suicide & Crisis Lifeline' },
  { country: 'United Kingdom', code: 'UK', number: '116 123', label: 'Samaritans' },
  { country: 'Canada', code: 'CA', number: '988', label: 'Suicide Crisis Helpline' },
];