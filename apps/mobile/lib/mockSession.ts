import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FeedComment, FeedPost, Room } from './seed';
import type { ChatMessage, Connection, KarmaLedgerEntry, KarmaRating } from '@isangha/shared';

const KEY = 'isangha-mock-session-v1';

export type StayInTouchOptSnapshot = {
  sessionId: string;
  fromUserId: string;
  toUserId: string;
};

export type MockSessionSnapshot = {
  onboardingDone: boolean;
  soulSyncAnswers: Record<string, string>;
  useDemoDataset: boolean;
  displayName?: string;
  bio?: string;
  memberSince?: string;
  verificationStatus?: 'not_started' | 'pending' | 'verified';
  notificationPrefs?: {
    roomReminders: boolean;
    practiceReminders: boolean;
    communityActivity: boolean;
  };
  roomReminders?: string[];
  createdRooms?: Room[];
  pendingFeedbackRoomId?: string | null;
  likedPosts?: string[];
  savedPosts?: string[];
  createdPosts?: FeedPost[];
  comments?: Record<string, FeedComment[]>;
  pollVotes?: Record<string, number>;
  completedPracticeDays?: string[];
  completedLessons?: string[];
  practiceStreak?: number;
  lastPracticeAt?: string | null;
  karmaLedger?: KarmaLedgerEntry[];
  ratings?: KarmaRating[];
  roomsCompleted?: number;
  feedbackSessionsCompleted?: number;
  /** Mutual Stay-in-touch unlocks — persist so Connections survives remounts. */
  connections?: Connection[];
  stayInTouchOpts?: StayInTouchOptSnapshot[];
  chatMessages?: ChatMessage[];
};

const defaultSnapshot: MockSessionSnapshot = {
  onboardingDone: false,
  soulSyncAnswers: {},
  useDemoDataset: false,
  notificationPrefs: {
    roomReminders: true,
    practiceReminders: true,
    communityActivity: false,
  },
};

export async function loadMockSession(): Promise<MockSessionSnapshot> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return defaultSnapshot;
    const parsed = JSON.parse(raw) as MockSessionSnapshot;
    const merged = { ...defaultSnapshot, ...parsed };
    if (merged.verificationStatus === 'pending') merged.verificationStatus = 'verified';
    return merged;
  } catch {
    return defaultSnapshot;
  }
}

export async function saveMockSession(snapshot: MockSessionSnapshot): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(snapshot));
}

export async function clearMockSession(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}