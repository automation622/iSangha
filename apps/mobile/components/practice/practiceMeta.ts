export type BreathPattern = { inhale: number; hold: number; exhale: number };

export const PRACTICE_META: Record<
  string,
  { minutesLabel: string; breathing: BreathPattern; metaLine: string }
> = {
  '7-day-meditation': {
    minutesLabel: '10–12 min a day',
    breathing: { inhale: 4, hold: 2, exhale: 6 },
    metaLine: '7 days',
  },
  'startup-practice': {
    minutesLabel: '8 min a day',
    breathing: { inhale: 4, hold: 0, exhale: 4 },
    metaLine: '5 days',
  },
  'breath-basics': {
    minutesLabel: '8 min a day',
    breathing: { inhale: 4, hold: 0, exhale: 6 },
    metaLine: '5 days',
  },
  'evening-wind-down': {
    minutesLabel: '12 min a night',
    breathing: { inhale: 4, hold: 7, exhale: 8 },
    metaLine: '3 nights',
  },
};

export function practiceMetaFor(slug: string) {
  return (
    PRACTICE_META[slug] ?? {
      minutesLabel: '10 min a day',
      breathing: { inhale: 4, hold: 2, exhale: 6 },
      metaLine: '7 days',
    }
  );
}

export function breathingLabel(pattern: BreathPattern): string {
  const hold = pattern.hold > 0 ? `-${pattern.hold}` : '';
  return `${pattern.inhale}${hold}-${pattern.exhale}`;
}