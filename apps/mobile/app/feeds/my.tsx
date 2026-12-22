import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { SegmentedControl } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import { PostCard } from '../../components/feeds/PostCard';
import { sortPostsNewest } from '../../components/feeds/feedMeta';
import { useApp } from '../../lib/AppContext';
import { CURRENT_USER_ID } from '../../lib/seed';

const TABS = [
  { value: 'posts' as const, label: 'Posts' },
  { value: 'saved' as const, label: 'Saved' },
];

export default function MyFeeds() {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('posts');
  const { feeds, likedPosts, savedPosts, toggleLike, toggleSave, pollVotes, votePoll } = useApp();

  const sorted = useMemo(() => sortPostsNewest(feeds), [feeds]);
  const visible = useMemo(() => {
    if (tab === 'saved') return sorted.filter((p) => savedPosts.has(p.id));
    return sorted.filter((p) => p.authorId === CURRENT_USER_ID);
  }, [savedPosts, sorted, tab]);

  return (
    <Screen entrance title="Your posts" back>
      <SegmentedControl options={TABS} value={tab} onChange={setTab} accessibilityLabel="Your posts filter" />
      {visible.length === 0 ? (
        <EmptyState
          illustration={tab === 'saved' ? 'saved' : 'feed'}
          title={tab === 'saved' ? 'Nothing saved here yet' : "Nothing from you here yet — and that's okay"}
          body={
            tab === 'saved'
              ? 'When a reflection stays with you, tap its bookmark and we will keep it here.'
              : 'Share only when something wants to be said. Listening quietly is welcome too.'
          }
          actionLabel={tab === 'saved' ? undefined : 'Write a post'}
          onAction={tab === 'saved' ? undefined : () => router.push('/feeds/create')}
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