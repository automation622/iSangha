export type PractitionerEvent = {
  id: string;
  title: string;
  whenLabel: string;
  donation: boolean;
  externalUrl: string;
};

export type Practitioner = {
  id: string;
  name: string;
  modality: string;
  bio: string;
  events: PractitionerEvent[];
};

/** Peer wellness listing only — not clinical advice. */
export const PRACTITIONER_DISCLAIMER =
  'Practitioners are independent. Not medical advice.';

export const seedPractitioners: Practitioner[] = [
  {
    id: 'pr-priya',
    name: 'Priya Nair',
    modality: 'Breathwork',
    bio: 'Holds gentle, donation-based breath circles for people who want a slower pace. Peer wellness companion — not a clinician.',
    events: [
      {
        id: 'ev-priya-thu',
        title: 'Thursday evening breath circle',
        whenLabel: 'Thu 7pm',
        donation: true,
        externalUrl: 'https://example.com/priya/breath-circle',
      },
      {
        id: 'ev-priya-sun',
        title: 'Sunday morning reset',
        whenLabel: 'Sun 9am',
        donation: true,
        externalUrl: 'https://example.com/priya/sunday-reset',
      },
    ],
  },
  {
    id: 'pr-maya',
    name: 'Maya Chen',
    modality: 'Yoga',
    bio: 'Offers accessible yoga sequences for stiff desks and tired evenings. Focused on comfort and community, not performance.',
    events: [
      {
        id: 'ev-maya-tue',
        title: 'Desk-to-mat unwind',
        whenLabel: 'Tue 6:30pm',
        donation: true,
        externalUrl: 'https://example.com/maya/desk-unwind',
      },
    ],
  },
  {
    id: 'pr-sam',
    name: 'Sam Okonkwo',
    modality: 'Meditation',
    bio: 'Guides short seated sits and walking meditations for beginners. Emphasizes kindness to yourself over “doing it right.”',
    events: [
      {
        id: 'ev-sam-wed',
        title: 'Midweek quiet sit',
        whenLabel: 'Wed 12pm',
        donation: true,
        externalUrl: 'https://example.com/sam/quiet-sit',
      },
      {
        id: 'ev-sam-sat',
        title: 'Weekend walking practice',
        whenLabel: 'Sat 10am',
        donation: true,
        externalUrl: 'https://example.com/sam/walking',
      },
    ],
  },
  {
    id: 'pr-lena',
    name: 'Lena Vogt',
    modality: 'Sound',
    bio: 'Hosts soft sound baths with bowls and voice. A restful space to lie down and listen — no experience needed.',
    events: [
      {
        id: 'ev-lena-fri',
        title: 'Friday sound rest',
        whenLabel: 'Fri 8pm',
        donation: true,
        externalUrl: 'https://example.com/lena/sound-rest',
      },
    ],
  },
  {
    id: 'pr-jordan',
    name: 'Jordan Hale',
    modality: 'Mindfulness',
    bio: 'Facilitates brief mindfulness check-ins and breath-aware pauses for busy weeks. Peer support framing only.',
    events: [
      {
        id: 'ev-jordan-mon',
        title: 'Monday pause & breath',
        whenLabel: 'Mon 8am',
        donation: true,
        externalUrl: 'https://example.com/jordan/monday-pause',
      },
      {
        id: 'ev-jordan-thu',
        title: 'Evening mindfulness drop-in',
        whenLabel: 'Thu 6pm',
        donation: true,
        externalUrl: 'https://example.com/jordan/evening',
      },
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
