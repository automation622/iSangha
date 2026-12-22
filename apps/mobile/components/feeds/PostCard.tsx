import { memo, useState } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';
import type { FeedPost } from '../../lib/seed';
import { postedAgo, postTypeBadge } from './feedMeta';
import { PollBlock } from './PollBlock';
import { RoomShareEmbed } from './RoomShareEmbed';
import { PostOptionsSheet } from './PostOptionsSheet';
import { cinematicForId } from '../../lib/cinematic';
import { BlurUpImage } from '../motion/BlurUpImage';
import { CURRENT_USER_ID } from '../../lib/seed';

export interface PostCardProps {
  post: FeedPost;
  /** List position — drives no-adjacent-repeat imagery. */
  index?: number;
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

function PostCardInner({
  post,
  index = 0,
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
  const { reportPost, blockUser, deleteOwnPost } = useApp();
  const [voicePlaying, setVoicePlaying] = useState(false);
  const { colors, motion, radius, reduceMotion, hero } = useTheme();
  const heartScale = useSharedValue(1);
  const bookmarkY = useSharedValue(0);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heartScale.value }] }));
  const bookmarkStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bookmarkY.value }],
  }));

  const handleLike = () => {
    if (!reduceMotion) {
      heartScale.value = withSequence(
        withSpring(1.25, motion.spring.bouncy),
        withSpring(1, motion.spring.bouncy),
      );
    }
    if (!liked) feedback('appreciate');
    onLike();
  };

  const handleSave = () => {
    if (!reduceMotion) {
      bookmarkY.value = withSequence(
        withSpring(-4, motion.spring.bouncy),
        withSpring(0, motion.spring.bouncy),
      );
    }
    if (!saved) feedback('save');
    onSave();
  };
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const typeBadge = post.type === 'text' || post.type === 'image' ? null : postTypeBadge(post.type);
  const likeColor = liked ? (colors.karmaAwareness as string) : (colors.textSecondary as string);
  const saveColor = saved ? (colors.textAccent as string) : (colors.textSecondary as string);

  const header = (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <Avatar name={post.author} size="md" />
      <View style={{ flex: 1, gap: 4 }}>
        <Text variant="bodyStrong">{post.author}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text variant="footnote" tone="tertiary">
            {postedAgo(post)}
          </Text>
          {typeBadge ? (
            <Badge label={typeBadge.label} icon={typeBadge.icon} size="sm" tone="neutral" solid />
          ) : null}
          {post.topic ? <Badge label={post.topic} size="sm" tone="neutral" /> : null}
          {post.mood ? <Badge label={`Feeling ${post.mood.toLowerCase()}`} size="sm" tone="neutral" /> : null}
        </View>
      </View>
    </View>
  );

  const bodyVariant = variant === 'detail' ? 'reading' : 'body';
  const body = (
    <Text variant={bodyVariant} numberOfLines={variant === 'list' ? 6 : undefined}>
      {post.body}
    </Text>
  );

  const hasOwnMedia = (post.type === 'image' || post.type === 'video') && !!post.coverVariant;
  const media = (
    <>
      {!hasOwnMedia && post.type !== 'poll' && post.type !== 'room-share' ? (
        <View style={{ marginTop: 16, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: hero.surface }} accessible={false}>
          <BlurUpImage source={cinematicForId(post.id, 'feed', index)} recyclingKey={`post:${post.id}:cover`} containerStyle={{ width: '100%', height: 176 }} />
          <LinearGradient colors={[...hero.scrimSoft]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 80 }} />
        </View>
      ) : null}
      {post.type === 'image' && post.coverVariant ? (
        <View style={{ marginTop: 16 }} accessible accessibilityLabel={post.mediaAlt}>
          <BlurUpImage source={post.photoUri && !post.photoUri.startsWith('seam://') ? { uri: post.photoUri } : cinematicForId(post.id, 'feed', index)} recyclingKey={`post:${post.id}:photo`} accessible accessibilityLabel={post.mediaAlt} containerStyle={{ width: '100%', height: 184, borderRadius: radius.lg }} />
        </View>
      ) : null}
      {post.voiceDurationSec ? (
        <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <IconButton icon={voicePlaying ? 'pause' : 'play'} variant="glass" size={40} accessibilityLabel={voicePlaying ? 'Pause voice preview' : 'Play voice preview (no audio yet)'} onPress={() => setVoicePlaying(!voicePlaying)} />
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            {[10,18,12,22,14,20,9,16,12,19,11,15].map((h,i)=>(<View key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: voicePlaying ? (colors.accent as string) : (colors.textTertiary as string) }} />))}
          </View>
          <Text variant="footnote" tone="tertiary">{post.voiceDurationSec}s</Text>
        </View>
      ) : null}
      {post.type === 'video' && post.coverVariant ? (
        <View style={{ marginTop: 16, position: 'relative' }}>
          <BlurUpImage source={cinematicForId(post.id, 'feed', index)} recyclingKey={`post:${post.id}:video`} containerStyle={{ width: '100%', height: 184, borderRadius: radius.lg }} />
          {variant === 'list' ? (
            <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
              <IconButton
                icon="play"
                variant="glass"
                size={56}
                accessibilityLabel="Open video preview (no video playback yet)"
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
                accessibilityLabel="Open video preview (no video playback yet)"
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
        onPress={handleLike}
        haptic="selection"
        scaleTo={0.92}
        accessibilityRole="button"
        accessibilityState={{ selected: liked }}
        accessibilityLabel={liked ? 'Appreciated' : 'Appreciate quietly'}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 10 }}
      >
        <Animated.View style={heartStyle}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={likeColor} />
        </Animated.View>
        <Text variant="callout" style={{ color: likeColor }}>
          {liked ? 'Appreciated' : 'Appreciate'}
        </Text>
      </PressableScale>
      <PressableScale
        onPress={onComment ?? (() => router.push(`/feeds/${post.id}`))}
        accessibilityLabel="Reply in conversation"
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 10 }}
      >
        <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary as string} />
        <Text variant="callout" tone="secondary">
          Reply
        </Text>
      </PressableScale>
      <View style={{ flex: 1 }} />
      <PressableScale
        onPress={handleSave}
        scaleTo={0.92}
        accessibilityRole="button"
        accessibilityState={{ selected: saved }}
        accessibilityLabel={saved ? 'Saved' : 'Save post'}
        style={{ minWidth: 44, minHeight: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' }}
      >
        <Animated.View style={bookmarkStyle}>
          <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color={saveColor} />
        </Animated.View>
      </PressableScale>
    </View>
  );

  const optionsButton = (
    <IconButton icon="ellipsis-horizontal" variant="ghost" size={32} accessibilityLabel="More options" onPress={() => setOptionsOpen(true)} />
  );
  const inner = (
    <View style={{ gap: 0 }}>
      {variant === 'list' && onPress ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <PressableScale onPress={onPress} scaleTo={0.985} haptic="light" accessibilityRole="button" accessibilityLabel={`Open post by ${post.author}`} style={{ flex: 1 }}>
              {header}
            </PressableScale>
            {optionsButton}
          </View>
          <PressableScale onPress={onPress} scaleTo={0.985} haptic="light" accessibilityRole="button" accessibilityLabel={`Open post by ${post.author}`}>
            <View style={{ marginTop: 12 }}>{body}</View>
          </PressableScale>
        </>
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 4 }}>
            <View style={{ flex: 1 }}>{header}</View>
            {optionsButton}
          </View>
          <View style={{ marginTop: 12 }}>{body}</View>
        </>
      )}
      {media}
      {actions}
      <PostOptionsSheet
        visible={optionsOpen}
        saved={saved}
        isOwn={post.authorId === CURRENT_USER_ID}
        authorName={post.author}
        onClose={() => setOptionsOpen(false)}
        onToggleSave={onSave}
        onReport={() => reportPost(post.id)}
        onBlock={() => { if (post.authorId) blockUser(post.authorId); }}
        onDelete={() => deleteOwnPost(post.id)}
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

  // No whole-card pressable: actions/media controls must not nest inside it.
  return <GlassCard>{inner}</GlassCard>;
}
/** Memoized for FlashList recycling (Vercel list-performance-item-memo). */
export const PostCard = memo(PostCardInner);
