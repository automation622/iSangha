import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { IconButton, SegmentedControl, SkeletonCard } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import { ComposerPrompt } from '../../components/feeds/ComposerPrompt';
import { PostCard } from '../../components/feeds/PostCard';
import { sortPostsNewest } from '../../components/feeds/feedMeta';
import { useApp } from '../../lib/AppContext';
import { CURRENT_USER_ID } from '../../lib/seed';
import { defaultFeatureFlags, isFeatureEnabled } from '../../lib/featureFlags';

const FILTERS = [
  { value: 'for_you' as const, label: 'For you' },
  { value: 'saved' as const, label: 'Saved' },
  { value: 'mine' as const, label: 'My posts' },
];

export default function FeedsTab() {
  const router = useRouter();
  const feedsEnabled = isFeatureEnabled(defaultFeatureFlags, 'feeds');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('for_you');
  const {
    feeds,
    likedPosts,
    savedPosts,
    toggleLike,
    toggleSave,
    pollVotes,
    votePoll,
    loading,
    hydrated,
  } = useApp();

  useEffect(() => {
    if (!feedsEnabled) {
      router.replace('/(tabs)/rooms');
    }
  }, [feedsEnabled, router]);

  const sorted = useMemo(() => sortPostsNewest(feeds), [feeds]);

  const visible = useMemo(() => {
    if (filter === 'saved') return sorted.filter((p) => savedPosts.has(p.id));
    if (filter === 'mine') {
      return sorted.filter((p) => p.authorId === CURRENT_USER_ID);
    }
    return sorted;
  }, [filter, savedPosts, sorted]);

  const showLoading = !hydrated || loading;

  if (!feedsEnabled) {
    return (
      <Screen title="Feeds" showTabs>
        <EmptyState
          illustration="feed"
          title="Feeds is paused"
          body="This tab is off for now. Rooms are still open when you need a circle."
          actionLabel="Go to Rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title="Feeds"
      subtitle="Stories and support from the sangha"
      showTabs
      refreshable
      headerRight={
        <IconButton
          icon="add"
          variant="ghost"
          accessibilityLabel="Write a post"
          onPress={() => router.push('/feeds/create')}
        />
      }
    >
      <SegmentedControl
        options={FILTERS}
        value={filter}
        onChange={setFilter}
        accessibilityLabel="Feed filter"
      />
      {filter === 'for_you' && !showLoading ? <ComposerPrompt /> : null}
      {showLoading ? (
        <View style={{ gap: 12 }}>
          <SkeletonCard withAvatar />
          <SkeletonCard withAvatar />
          <SkeletonCard withAvatar />
        </View>
      ) : visible.length === 0 ? (
        <EmptyState
          illustration={filter === 'saved' ? 'saved' : 'feed'}
          title={
            filter === 'saved'
              ? 'Nothing saved yet'
              : filter === 'mine'
                ? "You haven't posted yet"
                : "It's quiet here"
          }
          body={
            filter === 'saved'
              ? 'Tap the bookmark on a post to keep it here.'
              : filter === 'mine'
                ? 'Share a reflection. Someone may need to hear it.'
                : 'Be the first to share something kind.'
          }
          actionLabel={filter === 'saved' ? undefined : 'Write a post'}
          onAction={filter === 'saved' ? undefined : () => router.push('/feeds/create')}
        />
      ) : (
        <View style={{ gap: 12 }}>
          {visible.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              liked={likedPosts.has(post.id)}
              saved={savedPosts.has(post.id)}
              onLike={() => toggleLike(post.id)}
              onSave={() => toggleSave(post.id)}
              onComment={() => router.push(`/feeds/${post.id}`)}
              onPress={() => router.push(`/feeds/${post.id}`)}
              votedIndex={pollVotes[post.id]}
              onVote={(index) => votePoll(post.id, index)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
