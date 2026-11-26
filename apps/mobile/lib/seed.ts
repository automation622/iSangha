import type { KarmaRating } from '@isangha/shared';
import type { KarmaDimension } from '@isangha/design-tokens';

export type User = { id: string; name: string };
export type Room = {
  id: string;
  title: string;
  category: string;
  isLive: boolean;
  isLocked: boolean;
  hostId: string;
  scheduledAt?: string;
};
export type FeedPost = {
  id: string;
  type: 'text' | 'image' | 'video' | 'poll' | 'room-share';
  author: string;
  body: string;
  likes: number;
  saves: number;
  comments: number;
  pollOptions?: string[];
};

export const seedUsers: User[] = [
  { id: 'u1', name: 'Robert Fox' },
  { id: 'u2', name: 'Wade Warren' },
  { id: 'u3', name: 'Ava Chen' },
  { id: 'u4', name: 'Sam Rivera' },
];

export const seedRooms: Room[] = [
  {
    id: 'r1',
    title: 'Sangha Live: Anxiety Circle',
    category: 'Anxiety',
    isLive: true,
    isLocked: false,
    hostId: 'u1',
  },
  {
    id: 'r2',
    title: 'Morning Breath Room',
    category: 'Stress',
    isLive: false,
    isLocked: false,
    hostId: 'u2',
    scheduledAt: 'Tomorrow, 8:00 AM',
  },
  {
    id: 'r3',
    title: 'Locked Practice Circle',
    category: 'Grief',
    isLive: true,
    isLocked: true,
    hostId: 'u3',
  },
];

export const seedFeeds: FeedPost[] = [
  {
    id: 'f1',
    type: 'text',
    author: 'Wade Warren',
    body: 'iSangha helped me cope with anxiety — grateful for this sangha.',
    likes: 24,
    saves: 3,
    comments: 6,
  },
  {
    id: 'f2',
    type: 'poll',
    author: 'Ava Chen',
    body: 'What grounds you before a room?',
    pollOptions: ['Breath', 'Journal', 'Walk', 'Silence'],
    likes: 11,
    saves: 1,
    comments: 2,
  },
  {
    id: 'f3',
    type: 'room-share',
    author: 'Robert Fox',
    body: 'Join our evening calm circle — open seats.',
    likes: 8,
    saves: 4,
    comments: 0,
  },
];

export const soulSyncQuestions = [
  { id: 'q1', text: 'What emotional states do you most want support with?', type: 'chips' },
  { id: 'q2', text: 'How do you prefer to participate in group dialogue?', type: 'mcq' },
  { id: 'q3', text: 'What times are you usually available?', type: 'range' },
  { id: 'q4', text: 'How important is same-gender matching?', type: 'scale' },
  { id: 'q5', text: 'What topics feel safe to share anonymously?', type: 'chips' },
];

export const emptyKarma = (): Record<KarmaDimension, number> => ({
  understanding: 0,
  expressive: 0,
  participation: 0,
  effort: 0,
  awareness: 0,
});

export const initialRatings: KarmaRating[] = [];