import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  Badge,
  GlassCard,
  IconButton,
  PressableScale,
  Text,
} from '@isangha/ui';
import { CoverArt } from '../ui/CoverArt';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import type { FeedPost } from '../../lib/seed';
import { displayLikeCount, postedAgo, postTypeBadge } from './feedMeta';
import { PollBlock } from './PollBlock';
import { RoomShareEmbed } from './RoomShareEmbed';
import { PostOptionsSheet } from './PostOptionsSheet';

export interface PostCardProps {
  post: FeedPost;
  variant?: 'list' | 'detail';
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
  onComment?: () => void;
  onPress?: () => void;
  votedIndex?: number | null;
  onVote?: (index: number) => void;
}

export function PostCard({
  post,
  variant = 'list',
  liked,
  saved,
  onLike,
  onSave,
  onComment,
  onPress,
  votedIndex,
  onVote,
}: PostCardProps) {
  const router = useRouter();
  const { colors, radius } = useTheme();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const typeBadge = post.type === 'text' || post.type === 'image' ? null : postTypeBadge(post.type);
  const likeCount = displayLikeCount(post.likes, liked);
  const likeColor = liked ? (colors.karmaAwareness as string) : (colors.textSecondary as string);
  const saveColor = saved ? (colors.textAccent as string) : (colors.textSecondary as string);

  const header = (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <Avatar name={post.author} size="md" />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong">{post.author}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <Text variant="footnote" tone="tertiary">
            {postedAgo(post)}
          </Text>
          {typeBadge ? (
            <Badge label={typeBadge.label} icon={typeBadge.icon} size="sm" tone="neutral" solid />
          ) : null}
        </View>
      </View>
      <IconButton
        icon="ellipsis-horizontal"
        variant="ghost"
        size={32}
        accessibilityLabel="More options"
        onPress={() => setOptionsOpen(true)}
      />
    </View>
  );

  const bodyVariant = variant === 'detail' ? 'reading' : 'body';
  const body = (
    <Text
      variant={bodyVariant}
      numberOfLines={variant === 'list' ? 6 : undefined}
      onPress={variant === 'list' && onPress ? onPress : undefined}
      accessibilityRole={variant === 'list' && onPress ? 'link' : undefined}
      accessibilityLabel={variant === 'list' ? `Post by ${post.author}. ${post.body}` : undefined}
    >
      {post.body}
    </Text>
  );

  const media = (
    <>
      {post.type === 'image' && post.coverVariant ? (
        <View style={{ marginTop: 12 }} accessible accessibilityLabel={post.mediaAlt}>
          <CoverArt variant={post.coverVariant} height={180} radius={radius.sm} />
        </View>
      ) : null}
      {post.type === 'video' && post.coverVariant ? (
        <View style={{ marginTop: 12, position: 'relative' }}>
          <CoverArt variant={post.coverVariant} height={180} radius={radius.sm} />
          {variant === 'list' ? (
            <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
              <IconButton
                icon="play"
                variant="glass"
                size={56}
                accessibilityLabel="Play video"
                onPress={onPress}
              />
            </View>
          ) : videoPlaying ? (
            <View
              style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 12,
                height: 4,
                backgroundColor: colors.controlTrack as string,
                borderRadius: radius.pill,
              }}
            >
              <View
                style={{
                  width: '45%',
                  height: '100%',
                  backgroundColor: colors.accent as string,
                  borderRadius: radius.pill,
                }}
              />
            </View>
          ) : (
            <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
              <IconButton
                icon="play"
                variant="glass"
                size={56}
                accessibilityLabel="Play video"
                onPress={() => setVideoPlaying(true)}
              />
            </View>
          )}
          {post.durationLabel ? (
            <View style={{ position: 'absolute', right: 8, bottom: 8 }}>
              <Badge label={post.durationLabel} size="sm" tone="neutral" solid />
            </View>
          ) : null}
        </View>
      ) : null}
      {post.type === 'poll' && post.pollOptions ? (
        <PollBlock post={post} votedIndex={votedIndex} onVote={onVote} />
      ) : null}
      {post.type === 'room-share' && post.roomId ? <View style={{ marginTop: 12 }}><RoomShareEmbed roomId={post.roomId} /></View> : null}
    </>
  );

  const actions = (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 4 }}>
      <PressableScale
        onPress={onLike}
        accessibilityRole="button"
        accessibilityState={{ selected: liked }}
        accessibilityLabel={
          liked ? `Liked, ${likeCount} likes` : `Like, ${likeCount} ${likeCount === 1 ? 'like' : 'likes'}`
        }
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 10 }}
      >
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={likeColor} />
        <Text variant="callout" style={{ color: likeColor }}>
          {likeCount}
        </Text>
      </PressableScale>
      <PressableScale
        onPress={onComment ?? (() => router.push(`/feeds/${post.id}`))}
        accessibilityLabel={`Comments, ${post.comments}`}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 10 }}
      >
        <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary as string} />
        <Text variant="callout" tone="secondary">
          {post.comments}
        </Text>
      </PressableScale>
      <View style={{ flex: 1 }} />
      <PressableScale
        onPress={onSave}
        accessibilityRole="button"
        accessibilityState={{ selected: saved }}
        accessibilityLabel={saved ? 'Saved' : 'Save post'}
        style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}
      >
        <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color={saveColor} />
      </PressableScale>
    </View>
  );

  const inner = (
    <View style={{ gap: 0 }}>
      {header}
      <View style={{ marginTop: 12, gap: 0 }}>
        {body}
        {media}
      </View>
      {actions}
      <PostOptionsSheet
        visible={optionsOpen}
        saved={saved}
        onClose={() => setOptionsOpen(false)}
        onToggleSave={onSave}
      />
    </View>
  );

  if (variant === 'detail') {
    return (
      <GlassCard padding={5} level="card">
        {inner}
      </GlassCard>
    );
  }

  return (
    <GlassCard>
      {inner}
    </GlassCard>
  );
}