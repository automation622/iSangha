import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Chip, IconButton, SegmentedControl, SkeletonCard } from '@isangha/ui';
import { REFLECTION_TOPICS } from '../../lib/reflectionFeed';
import { useTheme } from '../../lib/theme';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import { ComposerPrompt } from '../../components/feeds/ComposerPrompt';
import { PostCard } from '../../components/feeds/PostCard';
import { sortPostsNewest } from '../../components/feeds/feedMeta';
import { useApp } from '../../lib/AppContext';
import { SharedElementSource } from '../../components/motion/SharedElement';
import { SwipeableRow } from '../../components/motion/SwipeableRow';
import { cinematic, cinematicForId } from '../../lib/cinematic';
import { CinematicHero, TAB_HERO_HEIGHT } from '../../components/product/Cinematic';
import { LogoMark } from '../../components/brand/LogoMark';
import { CURRENT_USER_ID } from '../../lib/seed';
import { defaultFeatureFlags, isFeatureEnabled } from '../../lib/featureFlags';

const FILTERS = [
  { value: 'for_you' as const, label: 'For you' },
  { value: 'saved' as const, label: 'Saved' },
  { value: 'mine' as const, label: 'My posts' },
];

export default function FeedsTab() {
  const router = useRouter();
  const { motion, reduceMotion } = useTheme();
  const feedsEnabled = isFeatureEnabled(defaultFeatureFlags, 'feeds');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('for_you');
  const [topic, setTopic] = useState<string | undefined>();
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
    blockedUserIds,
    reportedPostIds,
  } = useApp();

  useEffect(() => {
    if (!feedsEnabled) {
      router.replace('/(tabs)/rooms');
    }
  }, [feedsEnabled, router]);

  const sorted = useMemo(() => sortPostsNewest(feeds), [feeds]);

  const visible = useMemo(() => {
    const safe = sorted.filter((p) => p.authorId === CURRENT_USER_ID || (!blockedUserIds.includes(p.authorId ?? '') && !reportedPostIds.includes(p.id)));
    const byTopic = topic ? safe.filter((p) => p.topic === topic) : safe;
    if (filter === 'saved') return byTopic.filter((p) => savedPosts.has(p.id));
    if (filter === 'mine') return byTopic.filter((p) => p.authorId === CURRENT_USER_ID);
    return byTopic;
  }, [filter, savedPosts, sorted, blockedUserIds, reportedPostIds, topic]);

  const showLoading = !hydrated || loading;

  const hero = (
    <CinematicHero
      image={cinematic.community}
      eyebrow="Topic conversations"
      title="Share what is true, kindly"
      subtitle="No clout, no counts — just reflections from your sangha"
      height={TAB_HERO_HEIGHT}
    />
  );

  if (!feedsEnabled) {
    return (
      <Screen title="Feeds" hero={hero} headerLeft={<LogoMark variant="glass" size={32} />} showTabs>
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
      hero={hero}
      headerLeft={<LogoMark variant="glass" size={32} />}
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
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label="All topics" variant="choice" selected={!topic} onPress={() => setTopic(undefined)} />
        {REFLECTION_TOPICS.map((t) => (
          <Chip key={t} label={t} variant="choice" selected={topic === t} onPress={() => setTopic(topic === t ? undefined : t)} />
        ))}
      </View>
      {filter === 'for_you' && !showLoading ? <ComposerPrompt /> : null}
      {showLoading ? (
        <View accessible accessibilityLabel="Loading feed" accessibilityState={{ busy: true }} style={{ gap: 12 }}>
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
          actionLabel={filter === 'saved' ? 'Browse For you' : 'Write a post'}
          onAction={filter === 'saved' ? () => setFilter('for_you') : () => router.push('/feeds/create')}
        />
      ) : (
        <View style={{ gap: 12 }}>
          {visible.map((post, index) => (
            <Animated.View
              key={`${filter}-${post.id}`}
              entering={
                reduceMotion
                  ? undefined
                  : FadeInUp.delay(Math.min(index, 5) * 40)
                      .springify()
                      .damping(motion.spring.snappy.damping)
                      .stiffness(motion.spring.snappy.stiffness)
              }
            >
            <SwipeableRow left={{ label: likedPosts.has(post.id) ? 'Appreciated' : 'Appreciate', onAction: () => toggleLike(post.id) }} right={{ label: savedPosts.has(post.id) ? 'Saved' : 'Save', onAction: () => toggleSave(post.id) }}>
            <SharedElementSource payload={{ image: cinematicForId(post.id, 'feed', index), title: post.author, subtitle: post.body.slice(0, 80) }} onNavigate={() => router.push(`/feeds/${post.id}`)}>
              {(open) => (
            <PostCard
              index={index}
              post={post}
              liked={likedPosts.has(post.id)}
              saved={savedPosts.has(post.id)}
              onLike={() => toggleLike(post.id)}
              onSave={() => toggleSave(post.id)}
              onComment={() => router.push(`/feeds/${post.id}`)}
              onPress={open}
              votedIndex={pollVotes[post.id]}
              onVote={(index) => votePoll(post.id, index)}
            />
              )}
            </SharedElementSource>
            </SwipeableRow>
            </Animated.View>
          ))}
        </View>
      )}
    </Screen>
  );
}
