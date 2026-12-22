import type { KarmaRating } from '@isangha/shared';
import type { KarmaDimension } from '@isangha/design-tokens';
import type { CoverVariant } from '@isangha/ui';

export const CURRENT_USER_ID = 'u1';

export type User = { id: string; name: string; verified?: boolean };
export type RoomRecurrence = 'none' | 'weekly' | 'weekdays';
export type Room = {
  id: string;
  title: string;
  category: string;
  isLive: boolean;
  isLocked: boolean;
  hostId: string;
  scheduledAt?: string;
  description?: string;
  tags?: string[];
  languages?: string[];
  durationMinutes?: number;
  capacity?: number;
  participantIds?: string[];
  startedMinutesAgo?: number;
  recurrence?: RoomRecurrence;
  matchPercent?: number;
  coverVariant?: CoverVariant;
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
  authorId?: string;
  postedAt?: string;
  roomId?: string;
  coverVariant?: CoverVariant;
  mediaAlt?: string;
  durationLabel?: string;
  pollVotes?: number[];
  pollEndsAt?: string;
  mood?: string;
  topic?: string;
  /** Photo seam: local uri once image picker lands; coverVariant renders meanwhile. */
  photoUri?: string;
  /** Voice seam: recorded duration; audio file uri once recorder lands. */
  voiceUri?: string;
  voiceDurationSec?: number;
};
export type FeedComment = { id: string; postId: string; authorId: string; body: string; createdAt: string };

export type RoomHighlight = { id: string; roomId: string; body: string; topic: string };

export const seedRoomHighlights: RoomHighlight[] = [
  { id: 'h1', roomId: 'r1', body: 'Naming the worry out loud made it smaller.', topic: 'Anxiety' },
  { id: 'h2', roomId: 'r2', body: 'Three slow breaths before speaking helped the circle settle.', topic: 'Stress' },
  { id: 'h3', roomId: 'r4', body: 'Someone else feeling lonely made the night less heavy.', topic: 'Loneliness' },
];

export const seedUsers: User[] = [
  { id: 'u1', name: 'Arjun Mehta' },
  { id: 'u2', name: 'Tenzin Lama', verified: true },
  { id: 'u3', name: 'Mei-Lin Tan', verified: true },
  { id: 'u4', name: 'Diego Alvarez', verified: true },
  { id: 'u5', name: 'Kavita Deshmukh', verified: true },
  { id: 'u6', name: 'Chidi Eze', verified: true },
  { id: 'u7', name: 'Priya Nair', verified: true },
  { id: 'u8', name: 'Min-Jun Park', verified: true },
];

export const seedRooms: Room[] = [
  { id: 'r1', title: 'Sangha Live: Anxiety Circle', category: 'Anxiety', isLive: true, isLocked: false, hostId: 'u2', description: 'A gentle space to name what\'s weighing on you and breathe through it together.', tags: ['Anxiety', 'Breathwork', 'Beginners'], languages: ['English', 'Hindi'], durationMinutes: 60, capacity: 5, participantIds: ['u3', 'u5', 'u4'], startedMinutesAgo: 12, matchPercent: 86 },
  { id: 'r2', title: 'Morning Breath Room', category: 'Stress', isLive: false, isLocked: false, hostId: 'u5', scheduledAt: 'Tomorrow, 8:00 AM', description: 'Start the day with ten minutes of guided breathing and a short check-in.', tags: ['Stress', 'Breathwork'], languages: ['English'], durationMinutes: 30, capacity: 5, participantIds: ['u4', 'u6', 'u7'], recurrence: 'weekdays', matchPercent: 74 },
  { id: 'r3', title: 'Grief Sharing Circle', category: 'Grief', isLive: true, isLocked: true, hostId: 'u3', description: 'For anyone carrying loss. Share as much or as little as you like.', tags: ['Grief', 'Loss'], languages: ['English'], durationMinutes: 60, capacity: 5, participantIds: ['u6', 'u7', 'u8', 'u4'], startedMinutesAgo: 25, matchPercent: 68 },
  { id: 'r4', title: 'Loneliness Evening Check-in', category: 'Loneliness', isLive: false, isLocked: false, hostId: 'u6', scheduledAt: 'Today, 8:30 PM', description: 'A warm hello at the end of the day. Come as you are.', tags: ['Loneliness', 'Connection'], languages: ['English', 'Spanish'], durationMinutes: 45, capacity: 5, participantIds: ['u8'], recurrence: 'weekly', matchPercent: 81 },
  { id: 'r5', title: 'Burnout Recovery for Founders', category: 'Burnout', isLive: true, isLocked: false, hostId: 'u7', description: 'Honest talk about pressure, rest and finding your pace again.', tags: ['Burnout', 'Work stress', 'Founders'], languages: ['English'], durationMinutes: 60, capacity: 5, participantIds: ['u2', 'u3', 'u4', 'u5'], startedMinutesAgo: 5, matchPercent: 72 },
  { id: 'r6', title: 'After-Work Calm Circle', category: 'Stress', isLive: false, isLocked: false, hostId: 'u1', scheduledAt: 'Today, 6:00 PM', description: 'A slow end to the workday: a short sit, then an open circle.', tags: ['Stress', 'Rest'], languages: ['English'], durationMinutes: 45, capacity: 5, participantIds: ['u5'], recurrence: 'weekly', matchPercent: 90 },
];

export const seedFeeds: FeedPost[] = [
  { id: 'f1', type: 'text', author: 'Tenzin Lama', authorId: 'u2', body: 'iSangha helped me cope with anxiety. Grateful for this sangha.', likes: 24, saves: 3, comments: 2, postedAt: '2026-11-27T05:17:10.819Z' },
  { id: 'f2', type: 'poll', author: 'Mei-Lin Tan', authorId: 'u3', body: 'What grounds you before a room?', pollOptions: ['Breath', 'Journal', 'Walk', 'Silence'], pollVotes: [14, 6, 9, 11], likes: 11, saves: 1, comments: 1, postedAt: '2026-11-27T02:17:10.819Z', pollEndsAt: '2026-11-29T07:17:10.819Z' },
  { id: 'f3', type: 'room-share', author: 'Arjun Mehta', authorId: 'u1', body: 'Join our after-work calm circle tonight. A few seats are open.', likes: 8, saves: 4, comments: 0, roomId: 'r6', postedAt: '2026-11-26T23:17:10.819Z' },
  { id: 'f4', type: 'image', author: 'Kavita Deshmukh', authorId: 'u5', body: 'Ten quiet minutes by the window this morning. Small things help.', likes: 31, saves: 7, comments: 1, coverVariant: 'dawn', mediaAlt: 'Soft morning light through a window', postedAt: '2026-11-26T21:17:10.819Z' },
  { id: 'f5', type: 'text', author: 'Chidi Eze', authorId: 'u6', body: 'First time sharing in a room yesterday. Thank you all for listening without fixing.', likes: 42, saves: 5, comments: 2, postedAt: '2026-11-26T07:17:10.819Z' },
  { id: 'f6', type: 'video', author: 'Priya Nair', authorId: 'u7', body: 'A two-minute body scan for when your shoulders are up by your ears.', likes: 19, saves: 12, comments: 0, coverVariant: 'ocean', durationLabel: '2:00', mediaAlt: 'Body scan practice video', postedAt: '2026-11-25T07:17:10.819Z' },
];

export const seedComments: FeedComment[] = [
  { id: 'fc1', postId: 'f1', authorId: 'u3', body: 'So glad you found us.', createdAt: '2026-11-27T06:17:10.819Z' },
  { id: 'fc2', postId: 'f1', authorId: 'u5', body: 'Same here. This place is gentle.', createdAt: '2026-11-27T06:17:10.819Z' },
  { id: 'fc3', postId: 'f2', authorId: 'u6', body: 'Silence, then breath.', createdAt: '2026-11-27T03:17:10.819Z' },
  { id: 'fc4', postId: 'f4', authorId: 'u2', body: 'Love this.', createdAt: '2026-11-26T22:17:10.819Z' },
  { id: 'fc5', postId: 'f5', authorId: 'u3', body: 'Proud of you for sharing.', createdAt: '2026-11-26T07:17:10.819Z' },
  { id: 'fc6', postId: 'f5', authorId: 'u8', body: 'Thank you for being there.', createdAt: '2026-11-26T07:17:10.819Z' },
];

export const soulSyncQuestions = [
  { id: 'q1', text: 'What would you like support with?', type: 'chips' },
  { id: 'q2', text: 'How do you like to take part?', type: 'mcq' },
  { id: 'q3', text: 'When are you usually free?', type: 'chips' },
  { id: 'q4', text: 'How important is same-gender matching?', type: 'scale' },
  { id: 'q5', text: 'Which topics feel comfortable to share?', type: 'chips' },
  { id: 'language', text: 'Preferred language', type: 'chips' },
  { id: 'ageGroup', text: 'Your age group', type: 'chips' },
];

export const emptyKarma = (): Record<KarmaDimension, number> => ({
  understanding: 0, expressive: 0, participation: 0, effort: 0, awareness: 0,
});

export const initialRatings: KarmaRating[] = [];
