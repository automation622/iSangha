import type { FeedPost } from '../../lib/seed';
import { formatRelative } from '../../lib/format';
import type { IconName } from '@isangha/ui';

export function sortPostsNewest(posts: FeedPost[]): FeedPost[] {
  return [...posts].sort((a, b) => {
    const ta = a.postedAt ? new Date(a.postedAt).getTime() : 0;
    const tb = b.postedAt ? new Date(b.postedAt).getTime() : 0;
    return tb - ta;
  });
}

export function postedAgo(post: FeedPost, now = new Date()): string {
  if (!post.postedAt) return 'Just now';
  return formatRelative(post.postedAt, now);
}

export function formatPollEndsIn(pollEndsAt: string | undefined, now = new Date()): string {
  if (!pollEndsAt) return '3 days';
  const diff = new Date(pollEndsAt).getTime() - now.getTime();
  const days = Math.max(1, Math.ceil(diff / 86_400_000));
  return days === 1 ? '1 day' : `${days} days`;
}

export function postTypeBadge(type: FeedPost['type']): { label: string; icon: IconName } {
  switch (type) {
    case 'poll':
      return { label: 'Poll', icon: 'stats-chart-outline' };
    case 'room-share':
      return { label: 'Shared a room', icon: 'people-circle-outline' };
    case 'video':
      return { label: 'Video', icon: 'play-circle-outline' };
    default:
      return { label: 'Post', icon: 'document-text-outline' };
  }
}

export function displayLikeCount(likes: number, liked: boolean): number {
  return liked ? likes + 1 : likes;
}