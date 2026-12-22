import { useRef, useState } from 'react';
import { View, type ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Chip, GlassCard, IconButton, SecondaryButton, SectionHeader, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { PostCard } from '../../components/feeds/PostCard';
import { CommentRow } from '../../components/feeds/CommentRow';
import { useApp } from '../../lib/AppContext';
import { useToast } from '../../components/shell/Toast';

export default function FeedPostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const scrollRef = useRef<ScrollView | null>(null);
  const {
    feeds,
    likedPosts,
    savedPosts,
    toggleLike,
    toggleSave,
    comments,
    addComment,
    pollVotes,
    votePoll,
  } = useApp();
  const { show: showToast } = useToast();
  const [text, setText] = useState('');

  const post = feeds.find((f) => f.id === id);
  const postComments = post ? comments[post.id] ?? [] : [];

  if (!post) {
    return (
      <Screen title="Post" back>
        <ErrorState
          title="This post isn't available"
          body="It may have been removed, or the link has wandered. The sangha is still here."
          actionLabel="Back to feeds"
          onAction={() => router.replace('/(tabs)/feeds')}
        />
      </Screen>
    );
  }

  const submit = () => {
    const body = text.trim();
    if (!body) return;
    addComment(post.id, body);
    setText('');
    showToast({ title: 'Reply shared kindly' });
    requestAnimationFrame(() => {
      const node = scrollRef.current as { scrollToEnd?: (o: { animated: boolean }) => void } | null;
      node?.scrollToEnd?.({ animated: true });
    });
  };

  return (
    <Screen
      title="Post"
      back
      keyboardAware
      scrollRef={scrollRef}
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, flex: 1 }}>
          <View style={{ flex: 1 }}>
            <TextField
              hideLabel
              label="Add a reply"
              multiline
              maxLength={300}
              placeholder="Reply with kindness…"
              value={text}
              onChangeText={setText}
              onSubmitEditing={submit}
            />
          </View>
          <IconButton
            icon="arrow-up"
            variant="solid"
            size={32}
            accessibilityLabel="Post reply"
            disabled={!text.trim()}
            onPress={submit}
          />
        </View>
      }
    >
      <PostCard
        variant="detail"
        post={post}
        liked={likedPosts.has(post.id)}
        saved={savedPosts.has(post.id)}
        onLike={() => toggleLike(post.id)}
        onSave={() => toggleSave(post.id)}
        votedIndex={pollVotes[post.id]}
        onVote={(index) => votePoll(post.id, index)}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {['Thank you for sharing', 'I hear you', 'Sending warmth'].map((q) => (
          <Chip key={q} label={q} variant="choice" onPress={() => setText(q)} />
        ))}
      </View>
      <SectionHeader title="Replies" first />
      {postComments.length === 0 ? (
        <EmptyState
          compact
          illustration="comments"
          title="No replies yet — that's okay"
          body="A kind word is welcome here, and so is quiet company."
          inCard={false}
        />
      ) : (
        <GlassCard compact>
          {postComments.map((c, i) => (
            <CommentRow key={c.id} comment={c} showDivider={i < postComments.length - 1} />
          ))}
        </GlassCard>
      )}
      {/* Secondary action below replies: above the fold it sat in the
          reply footer's band on short screens (360x740 audit overlap). */}
      <SecondaryButton
        title="Make a share card"
        onPress={() => router.push({ pathname: '/reflection/share-card', params: { text: post.body, mood: post.mood ?? '' } })}
      />
    </Screen>
  );
}