import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, IconButton, PressableScale, SegmentedControl, SkeletonCard, Text } from '@isangha/ui';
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
import { ScreenScrollProvider } from '../../components/motion/Parallax';
import { LotusRefreshIndicator } from '../../components/motion/LotusRefresh';
import { VirtualList } from '../../components/perf/VirtualList';
import { chromeScrollY } from '../../lib/liquidChrome';
import { useContentGutter } from '../../lib/responsive';
import { useTabBarClearance } from '../../components/shell/layout';
import { cinematic, cinematicForId } from '../../lib/cinematic';
import { CinematicHero, TAB_HERO_HEIGHT } from '../../components/product/Cinematic';
import { LogoMark } from '../../components/brand/LogoMark';
import { CURRENT_USER_ID, type FeedPost } from '../../lib/seed';
import { defaultFeatureFlags, isFeatureEnabled } from '../../lib/featureFlags';

const FILTERS = [
  { value: 'for_you' as const, label: 'For you' },
  { value: 'saved' as const, label: 'Saved' },
  { value: 'mine' as const, label: 'My posts' },
];

/**
 * Feeds is a FlashList-owned scroller (VirtualList), not ScrollView+map:
 * cells recycle, images carry recyclingKeys, and only ~1.5 screens of
 * cards stay mounted however long the reflection feed grows. Screen
 * chrome (header morph, liquid tab capsule, hero parallax) is driven
 * by the list's scroll offset via `scrollOffset`.
 */
export default function FeedsTab() {
  const router = useRouter();
  const { colors, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const gutter = useContentGutter();
  const tabClearance = useTabBarClearance();
  const listScrollY = useSharedValue(0);
  const feedsEnabled = isFeatureEnabled(defaultFeatureFlags, 'feeds');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('for_you');
  const [topic, setTopic] = useState<string | undefined>();
  const [refreshing, setRefreshing] = useState(false);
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
    refresh,
    fetchError,
    clearFetchError,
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

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      listScrollY.value = y;
      chromeScrollY.value = y;
    },
    [listScrollY],
  );

  const onPull = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  const hero = (
    <CinematicHero
      image={cinematic.community}
      title="Share what is true, kindly"
      subtitle="A quiet corner to share, listen, and be heard — free for everyone"
      height={TAB_HERO_HEIGHT}
    />
  );

  if (!feedsEnabled) {
    return (
      <Screen title="Feeds" hero={hero} headerLeft={<LogoMark variant="glass" size={32} />} showTabs>
        <EmptyState
          illustration="feed"
          title="Feeds is paused"
          body="This corner is resting for now. Rooms are still open whenever you would like a circle."
          actionLabel="Go to Rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      </Screen>
    );
  }

  const header = (
    <ScreenScrollProvider value={listScrollY}>
      <View style={{ gap: layout.contentGap, paddingBottom: 12 }}>
        {fetchError ? (
          <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 20, backgroundColor: colors.glassFillStrong as string, borderWidth: 1, borderColor: colors.glassBorder as string }}>
            <Text variant="footnote" style={{ flex: 1 }}>{fetchError}</Text>
            <PressableScale onPress={() => { clearFetchError(); void refresh(); }} accessibilityRole="button" accessibilityLabel="Retry" style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}><Text variant="footnote" style={{ color: colors.goldText as string, fontWeight: '700' }}>Retry</Text></PressableScale>
          </View>
        ) : null}
        {hero}
        <LotusRefreshIndicator refreshing={refreshing} scrollY={listScrollY} />
        <SegmentedControl
          testID="feeds-filter"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
          accessibilityLabel="Feed filter"
        />
        {/* One scrolling row: nine wrapping chips pushed the first
            reflection below the fold; filters serve content, not vice versa. */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingRight: 8 }}>
          <Chip testID="feeds-topic-all" label="All topics" variant="choice" selected={!topic} onPress={() => setTopic(undefined)} />
          {REFLECTION_TOPICS.map((t) => (
            <Chip key={t} label={t} variant="choice" selected={topic === t} onPress={() => setTopic(topic === t ? undefined : t)} />
          ))}
        </ScrollView>
        {filter === 'for_you' && !showLoading ? <ComposerPrompt /> : null}
      </View>
    </ScreenScrollProvider>
  );

  const empty = showLoading ? (
    <View accessible accessibilityLabel="Loading feed" accessibilityState={{ busy: true }} style={{ gap: 12 }}>
      <SkeletonCard withAvatar />
      <SkeletonCard withAvatar />
      <SkeletonCard withAvatar />
    </View>
  ) : (
    <EmptyState
      illustration={filter === 'saved' ? 'saved' : 'feed'}
      title={
        filter === 'saved'
          ? 'Nothing saved here yet'
          : filter === 'mine'
            ? 'Nothing from you here yet — and that\'s okay'
            : "It's quiet here"
      }
      body={
        filter === 'saved'
          ? 'When a reflection stays with you, tap its bookmark and we will keep it here.'
          : filter === 'mine'
            ? 'Share only when something wants to be said. Listening quietly is welcome too.'
            : 'No rush to fill the silence. Share when you are ready, or simply sit with us.'
      }
      actionLabel={filter === 'saved' ? 'Browse For you' : 'Write a post'}
      onAction={filter === 'saved' ? () => setFilter('for_you') : () => router.push('/feeds/create')}
    />
  );

  const keyOf = useCallback((post: FeedPost) => post.id, []);
  const getItemType = useCallback((post: FeedPost) => post.type, []);
  const extraData = useMemo(
    () => ({ filter, topic, likedPosts, savedPosts, pollVotes }),
    [filter, topic, likedPosts, savedPosts, pollVotes],
  );
  const renderItem = useCallback(({ item: post, index }: { item: FeedPost; index: number }) => (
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
            onVote={(i) => votePoll(post.id, i)}
          />
        )}
      </SharedElementSource>
    </SwipeableRow>
  ), [likedPosts, savedPosts, pollVotes, router, toggleLike, toggleSave, votePoll]);

  return (
    <Screen
      title="Feeds"
      header="compact"
      scroll={false}
      contentInsets={false}
      scrollOffset={listScrollY}
      headerLeft={<LogoMark variant="glass" size={32} />}
      showTabs
      headerRight={
        <IconButton
          testID="feeds-create"
          icon="add"
          variant="ghost"
          accessibilityLabel="Write a post"
          onPress={() => router.push('/feeds/create')}
        />
      }
    >
      <VirtualList
        data={showLoading ? [] : visible}
        keyOf={keyOf}
        renderItem={renderItem}
        getItemType={getItemType}
        extraData={extraData}
        gap={12}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        contentContainerStyle={{
          paddingTop: insets.top + layout.navBarHeight + 4,
          paddingHorizontal: gutter,
          paddingBottom: tabClearance,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onPull}
            tintColor="transparent"
            colors={['transparent']}
            progressBackgroundColor="transparent"
          />
        }
      />
    </Screen>
  );
}
