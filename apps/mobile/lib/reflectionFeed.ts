import { safeGetItem, safeSetItem } from './safeStorage';
import type { FeedComment, FeedPost } from './seed';

/** Phase A reflection/feed local persistence. Server sync replaces this seam later. */
export const REFLECTION_MOODS = ['Grateful', 'Calm', 'Hopeful', 'Tender', 'Anxious', 'Heavy', 'Joyful'] as const;
export const REFLECTION_TOPICS = ['Gratitude', 'Anxiety', 'Grief', 'Sleep', 'Breathwork', 'Loneliness', 'Burnout', 'Kindness'] as const;
export type ReflectionMood = (typeof REFLECTION_MOODS)[number];
export type ReflectionTopic = (typeof REFLECTION_TOPICS)[number];

export type FeedLocalState = {
  createdPosts: FeedPost[];
  comments: Record<string, FeedComment[]>;
  likedPosts: string[];
  savedPosts: string[];
  blockedUserIds: string[];
  reportedPostIds: string[];
};

const KEY = 'isangha-feed-local-v1';
const empty: FeedLocalState = { createdPosts: [], comments: {}, likedPosts: [], savedPosts: [], blockedUserIds: [], reportedPostIds: [] };

export async function loadFeedLocalState(): Promise<FeedLocalState> {
  try {
    const raw = await safeGetItem(KEY);
    if (!raw) return empty;
    const p = JSON.parse(raw) as Partial<FeedLocalState>;
    return {
      createdPosts: Array.isArray(p.createdPosts) ? p.createdPosts : [],
      comments: p.comments && typeof p.comments === 'object' ? p.comments : {},
      likedPosts: Array.isArray(p.likedPosts) ? p.likedPosts : [],
      savedPosts: Array.isArray(p.savedPosts) ? p.savedPosts : [],
      blockedUserIds: Array.isArray(p.blockedUserIds) ? p.blockedUserIds : [],
      reportedPostIds: Array.isArray(p.reportedPostIds) ? p.reportedPostIds : [],
    };
  } catch { return empty; }
}
export async function saveFeedLocalState(s: FeedLocalState): Promise<void> {
  await safeSetItem(KEY, JSON.stringify(s));
}
