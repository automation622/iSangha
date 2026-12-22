/**
 * Alternative-medicine practitioner marketplace (Atin vision).
 *
 * Not-for-profit, donation-first: no fixed prices, nobody locked out for
 * inability to pay. No following, no clout metrics, no swiping — people
 * meet in small rooms first; 1-on-1 opens only by mutual consent.
 * Practitioners are independent; this is peer wellness, not medical advice.
 */

export type PractitionerEventKind = 'event' | 'session' | 'service';

export type PractitionerEvent = {
  id: string;
  kind: PractitionerEventKind;
  title: string;
  whenLabel: string;
  /** Always donation-based in the marketplace; amount is never fixed. */
  donation: true;
  suggestedDonation?: string;
  capacity?: number;
  externalUrl: string;
};

export type PractitionerVideo = {
  id: string;
  title: string;
  topic: string;
  minutes: number;
  viewsLabel: string;
  externalUrl: string;
};

export type Practitioner = {
  id: string;
  name: string;
  modality: string;
  bio: string;
  languages: string[];
  locationLabel: string;
  focusAreas: string[];
  yearsLabel: string;
  verified: boolean;
  events: PractitionerEvent[];
  videos: PractitionerVideo[];
};

/** Peer wellness listing only — not clinical advice. */
export const PRACTITIONER_DISCLAIMER =
  'Practitioners are independent community members, not clinicians — this is peer wellness, not medical advice. Every offering is donation-based: give what feels right, including nothing.';

export const DONATION_PRINCIPLE =
  'No fixed price, ever. Circles run on gratitude, and nobody is turned away for giving nothing — you belong here either way.';

const ev = (
  id: string,
  kind: PractitionerEventKind,
  title: string,
  whenLabel: string,
  capacity: number,
): PractitionerEvent => ({
  id,
  kind,
  title,
  whenLabel,
  donation: true,
  suggestedDonation: 'give what feels right, including nothing',
  capacity,
  externalUrl: `/practitioners/host?event=${id}`,
});

const vid = (
  id: string,
  title: string,
  topic: string,
  minutes: number,
): PractitionerVideo => ({
  id,
  title,
  topic,
  minutes,
  viewsLabel: 'Community teaching',
  externalUrl: `/practitioners/watch?video=${id}`,
});

export const seedPractitioners: Practitioner[] = [
  {
    id: 'pr-priya',
    name: 'Priya Nair',
    modality: 'Breathwork',
    bio: 'Holds gentle, donation-based breath circles for people who want a slower pace. Peer wellness companion — not a clinician.',
    languages: ['English', 'Hindi', 'Malayalam'],
    locationLabel: 'Kochi · online worldwide',
    focusAreas: ['Anxiety', 'Sleep', 'Grief'],
    yearsLabel: '6 years holding circles',
    verified: true,
    events: [
      ev('ev-priya-thu', 'session', 'Thursday evening breath circle', 'Thu 7pm', 8),
      ev('ev-priya-sun', 'event', 'Sunday morning reset', 'Sun 9am', 12),
      ev('ev-priya-121', 'service', '1-on-1 breath guidance', 'By mutual consent', 1),
    ],
    videos: [
      vid('v-priya-1', 'Why the exhale calms the nervous system', 'Breath basics', 8),
      vid('v-priya-2', 'A 4-minute reset for hard evenings', 'Practice', 4),
    ],
  },
  {
    id: 'pr-maya',
    name: 'Li Wei Zhang',
    modality: 'Yoga',
    bio: 'Offers accessible yoga sequences for stiff desks and tired evenings. Focused on comfort and community, not performance.',
    languages: ['English', 'Mandarin'],
    locationLabel: 'Singapore · online worldwide',
    focusAreas: ['Back pain', 'Desk body', 'Energy'],
    yearsLabel: '9 years teaching',
    verified: true,
    events: [
      ev('ev-maya-tue', 'session', 'Desk-to-mat unwind', 'Tue 6:30pm', 10),
      ev('ev-maya-sat', 'event', 'Sunrise gentle flow', 'Sat 7am', 16),
    ],
    videos: [
      vid('v-maya-1', 'Five poses for a stiff desk body', 'Movement', 11),
      vid('v-maya-2', 'Yoga nidra for deep rest', 'Sleep', 18),
    ],
  },
  {
    id: 'pr-sam',
    name: 'Adaeze Okafor',
    modality: 'Meditation',
    bio: 'Guides short seated sits and walking meditations for beginners. Emphasizes kindness to yourself over “doing it right.”',
    languages: ['English', 'French'],
    locationLabel: 'Lagos · online worldwide',
    focusAreas: ['Beginners', 'Focus', 'Self-kindness'],
    yearsLabel: '5 years guiding sits',
    verified: true,
    events: [
      ev('ev-sam-wed', 'session', 'Midweek quiet sit', 'Wed 12pm', 8),
      ev('ev-sam-sat', 'event', 'Weekend walking practice', 'Sat 10am', 12),
    ],
    videos: [vid('v-sam-1', 'Meditation is returning, not emptying', 'Mindfulness', 7)],
  },
  {
    id: 'pr-lena',
    name: 'Freya Lindqvist',
    modality: 'Sound',
    bio: 'Hosts soft sound baths with bowls and voice. A restful space to lie down and listen — no experience needed.',
    languages: ['English', 'German'],
    locationLabel: 'Berlin · online worldwide',
    focusAreas: ['Rest', 'Sleep', 'Burnout'],
    yearsLabel: '7 years of sound work',
    verified: false,
    events: [ev('ev-lena-fri', 'session', 'Friday sound rest', 'Fri 8pm', 14)],
    videos: [vid('v-lena-1', 'How sound baths help the body settle', 'Sound', 9)],
  },
  {
    id: 'pr-jordan',
    name: 'Noah Bennett',
    modality: 'Mindfulness',
    bio: 'Facilitates brief mindfulness check-ins and breath-aware pauses for busy weeks. Peer support framing only.',
    languages: ['English', 'Spanish'],
    locationLabel: 'Austin · online worldwide',
    focusAreas: ['Stress', 'Work', 'Habits'],
    yearsLabel: '4 years facilitating',
    verified: true,
    events: [
      ev('ev-jordan-mon', 'session', 'Monday pause & breath', 'Mon 8am', 8),
      ev('ev-jordan-thu', 'event', 'Evening mindfulness drop-in', 'Thu 6pm', 12),
    ],
    videos: [vid('v-jordan-1', 'The 90-second pause at work', 'Mindfulness', 5)],
  },
  {
    id: 'pr-ananya',
    name: 'Ananya Iyer',
    modality: 'Ayurveda',
    bio: 'Shares everyday Ayurvedic rhythms — food, sleep, seasons — as education and gentle lifestyle guidance, never diagnosis.',
    languages: ['English', 'Hindi', 'Tamil'],
    locationLabel: 'Bengaluru · online worldwide',
    focusAreas: ['Digestion', 'Sleep rhythm', 'Seasons'],
    yearsLabel: '11 years of practice',
    verified: true,
    events: [
      ev('ev-ananya-wed', 'event', 'Seasonal rhythms circle', 'Wed 7pm', 10),
      ev('ev-ananya-121', 'service', 'Lifestyle guidance conversation', 'By mutual consent', 1),
    ],
    videos: [
      vid('v-ananya-1', 'Eating with the season, simply', 'Ayurveda basics', 12),
      vid('v-ananya-2', 'Wind-down rituals that actually stick', 'Sleep', 8),
    ],
  },
];

export function getPractitioner(id: string | undefined): Practitioner | undefined {
  if (!id) return undefined;
  return seedPractitioners.find((p) => p.id === id);
}

export const practitionerModalities = [
  'All',
  ...Array.from(new Set(seedPractitioners.map((p) => p.modality))),
] as const;

export const allPractitionerVideos: (PractitionerVideo & {
  practitionerId: string;
  practitionerName: string;
  modality: string;
})[] = seedPractitioners.flatMap((p) =>
  p.videos.map((v) => ({
    ...v,
    practitionerId: p.id,
    practitionerName: p.name,
    modality: p.modality,
  })),
);

/* ------------------------------------------------------------------ */
/* AI-summarized history sharing — consent-first, user-controlled.     */
/* The coach holds the journey; sharing is opt-in per section,         */
/* time-boxed, revocable, and never sent without explicit consent.     */
/* ------------------------------------------------------------------ */

export type HistorySectionId = 'mood' | 'practice' | 'reflections' | 'rooms' | 'goals';

export interface HistorySection {
  id: HistorySectionId;
  label: string;
  summary: string;
  sensitive: boolean;
}

export function buildHistorySummary(input: {
  mood: string | null;
  practiceStreak: number;
  completedPracticeDays: number;
  completedLessons: number;
}): HistorySection[] {
  return [
    {
      id: 'mood',
      label: 'Mood pattern',
      summary: input.mood
        ? `Recent check-ins lean “${input.mood}”. Evenings tend to be heavier than mornings.`
        : 'No check-ins yet — that\'s okay. Nothing to catch up on.',
      sensitive: true,
    },
    {
      id: 'practice',
      label: 'Practice rhythm',
      summary:
        input.completedPracticeDays > 0
          ? `Has sat for practice on ${input.completedPracticeDays} day${input.completedPracticeDays === 1 ? '' : 's'}. Rest days are part of the rhythm too.`
          : 'Just beginning a practice rhythm — beginning where they are.',
      sensitive: false,
    },
    {
      id: 'reflections',
      label: 'Reflection themes',
      summary:
        'Themes will appear here only as reflections are shared — nothing is guessed about you. No diagnosis, ever.',
      sensitive: true,
    },
    {
      id: 'rooms',
      label: 'Circle participation',
      summary: 'How you like to take part will be described here only in your own words — listening first is always welcome.',
      sensitive: false,
    },
    {
      id: 'goals',
      label: 'What they hope for',
      summary: 'Your hopes, in your own words, when you choose to share them. Nothing is assumed about you.',
      sensitive: false,
    },
  ];
}

export const HISTORY_SHARE_RULES = [
  'You choose exactly which sections are shared — nothing is sent unless you say so.',
  'Access ends on its own after 7 days, and you can take it back sooner, any time.',
  'The practitioner sees only this summary — never your journal, messages or raw history.',
  'Sharing never opens 1-on-1 chat by itself — that still needs both of you to choose it.',
] as const;
