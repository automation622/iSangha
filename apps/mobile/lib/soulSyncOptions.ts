import type { IconName } from '@isangha/ui';

export type SoulSyncOption = { label: string; description?: string; icon?: IconName };
export type SoulSyncQuestionConfig = {
  id: 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'language' | 'ageGroup';
  title: string;
  helper: string;
  display: 'chips' | 'cards' | 'scale';
  multi: boolean;
  required: boolean;
  options: SoulSyncOption[];
};

export const soulSyncQuestionConfig: SoulSyncQuestionConfig[] = [
  {
    id: 'q1',
    title: 'What would you like support with?',
    helper: 'Choose any that feel true right now.',
    display: 'chips',
    multi: true,
    required: true,
    options: ['Anxiety', 'Stress', 'Grief', 'Loneliness', 'Burnout'].map((label) => ({ label })),
  },
  {
    id: 'q2',
    title: 'How do you like to take part?',
    helper: "There's no wrong way to be in a room.",
    display: 'cards',
    multi: false,
    required: true,
    options: [
      { label: 'Listen more', description: "I'd mostly like to listen" },
      { label: 'Share openly', description: "I'm ready to talk things through" },
      { label: 'A bit of both', description: 'Listen first, share when it feels right' },
      { label: 'Guide others', description: 'I like helping conversations flow' },
    ],
  },
  {
    id: 'q3',
    title: 'When are you usually free?',
    helper: 'Pick all that work for you.',
    display: 'chips',
    multi: true,
    required: true,
    options: [
      { label: 'Mornings', icon: 'sunny-outline' },
      { label: 'Afternoons', icon: 'partly-sunny-outline' },
      { label: 'Evenings', icon: 'moon-outline' },
      { label: 'Weekends', icon: 'calendar-outline' },
    ],
  },
  {
    id: 'q4',
    title: 'How important is same-gender matching?',
    helper: "We'll respect this whenever we can.",
    display: 'scale',
    multi: false,
    required: false,
    options: ['Not important', 'Somewhat', 'Important', 'Essential'].map((label) => ({ label })),
  },
  {
    id: 'q5',
    title: 'Which topics feel comfortable to share?',
    helper: "We'll suggest rooms that feel safe for you.",
    display: 'chips',
    multi: true,
    required: false,
    options: ['Relationships', 'Work', 'Health', 'Family', 'Spirituality'].map((label) => ({ label })),
  },
  {
    id: 'language',
    title: 'Preferred language',
    helper: 'Rooms will match this language when possible.',
    display: 'chips',
    multi: false,
    required: true,
    options: ['English', 'Hindi', 'Spanish'].map((label) => ({ label })),
  },
  {
    id: 'ageGroup',
    title: 'Your age group',
    helper: 'Helps us suggest circles that feel peer-aligned.',
    display: 'chips',
    multi: false,
    required: true,
    options: ['18–24', '25–34', '35–44', '45–54', '55+'].map((label) => ({ label })),
  },
];

const LEGACY: Record<string, Record<string, string>> = {
  q2: { Balanced: 'A bit of both', Facilitate: 'Guide others', 'Mostly quiet': 'Listen more' },
  q4: { Sometimes: 'Somewhat' },
};

export function parseSoulSyncAnswer(questionId: string, raw: string | undefined): string[] {
  if (!raw) return [];
  const q = soulSyncQuestionConfig.find((x) => x.id === questionId);
  const parts = raw.split(', ').map((p) => LEGACY[questionId]?.[p] ?? p);
  if (!q) return parts;
  const allowed = new Set(q.options.map((o) => o.label));
  return parts.filter((p) => allowed.has(p));
}

export function serializeSoulSyncAnswer(values: string[]): string {
  return values.join(', ');
}

/** @deprecated */
export const soulSyncOptionsByQuestion: Record<string, string[]> = Object.fromEntries(
  soulSyncQuestionConfig.map((q) => [q.id, q.options.map((o) => o.label)]),
);