import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, PrimaryButton, SecondaryButton, fontSize, spacing } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { CardArtHeader } from '../../components/brand/CardArtHeader';

const FEED_FILTERS = ['All', 'Saved', 'My posts'] as const;

export default function FeedsTab() {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FEED_FILTERS)[number]>('All');
  const { feeds, likedPosts, savedPosts, toggleLike, toggleSave, displayName } = useApp();
  const { colors, spacing } = useTheme();

  const visible = feeds.filter((post) => {
    if (filter === 'Saved') return savedPosts.has(post.id);
    if (filter === 'My posts') return post.author === displayName;
    return true;
  });

  return (
    <Screen title="Feeds" subtitle="Community posts & polls" showTabs>
      <View style={styles.chips}>
        {FEED_FILTERS.map((c) => (
          <Chip key={c} label={c} selected={filter === c} onPress={() => setFilter(c)} />
        ))}
      </View>
      {visible.map((post, i) => (
        <StaggeredFadeIn key={post.id} index={i}>
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <CardArtHeader variant="feed" height={48} label={post.type} />
            <View style={{ padding: spacing.md, paddingTop: 0, gap: spacing.sm }}>
            <Text style={[styles.author, { color: colors.textPrimary }]}>{post.author}</Text>
            <Text style={[styles.body, { color: colors.textPrimary }]}>{post.body}</Text>
            {post.pollOptions ? (
              <View style={styles.poll}>
                {post.pollOptions.map((o) => (
                  <Text key={o} style={[styles.pollOpt, { color: colors.textSecondary }]}>
                    • {o}
                  </Text>
                ))}
              </View>
            ) : null}
            <View style={styles.actions}>
              <Pressable onPress={() => toggleLike(post.id)}>
                <Text style={[styles.action, { color: colors.actionPrimary }]}>
                  {likedPosts.has(post.id) ? '♥ Liked' : 'Like'}
                </Text>
              </Pressable>
              <Pressable onPress={() => toggleSave(post.id)}>
                <Text style={[styles.action, { color: colors.actionPrimary }]}>
                  {savedPosts.has(post.id) ? 'Saved' : 'Save'}
                </Text>
              </Pressable>
              <Pressable onPress={() => router.push(`/feeds/${post.id}`)}>
                <Text style={[styles.action, { color: colors.actionPrimary }]}>Comment</Text>
              </Pressable>
            </View>
            </View>
          </View>
        </StaggeredFadeIn>
      ))}
      <View style={styles.ctaRow}>
        <PrimaryButton title="Create post" onPress={() => router.push('/feeds/create')} style={styles.ctaBtn} />
        <SecondaryButton title="My feeds" onPress={() => router.push('/feeds/my')} style={styles.ctaBtn} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 4,
  },
  author: { fontFamily: 'Barlow_700Bold' },
  body: { fontFamily: 'Barlow_400Regular', lineHeight: 20 },
  poll: { gap: 4 },
  pollOpt: { fontFamily: 'Barlow_500Medium', fontSize: fontSize.bodySmall },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { fontFamily: 'Barlow_600SemiBold', fontSize: fontSize.bodySmall },
  ctaRow: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm, width: '100%' },
  ctaBtn: { flex: 1, minHeight: 52, alignSelf: 'stretch' },
});