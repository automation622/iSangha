import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, PrimaryButton, colors, fontSize, spacing } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function FeedsTab() {
  const router = useRouter();
  const { feeds, likedPosts, savedPosts, toggleLike, toggleSave } = useApp();

  return (
    <Screen title="Feeds" showTabs>
      <View style={styles.chips}>
        {['All', 'Saved', 'My posts'].map((c, i) => (
          <Chip key={c} label={c} selected={i === 0} />
        ))}
      </View>
      {feeds.map((post) => (
        <View key={post.id} style={styles.card}>
          <Text style={styles.author}>{post.author}</Text>
          <Text style={styles.body}>{post.body}</Text>
          {post.pollOptions ? (
            <View style={styles.poll}>
              {post.pollOptions.map((o) => (
                <Text key={o} style={styles.pollOpt}>
                  • {o}
                </Text>
              ))}
            </View>
          ) : null}
          <View style={styles.actions}>
            <Pressable onPress={() => toggleLike(post.id)}>
              <Text style={styles.action}>{likedPosts.has(post.id) ? '♥ Liked' : 'Like'}</Text>
            </Pressable>
            <Pressable onPress={() => toggleSave(post.id)}>
              <Text style={styles.action}>{savedPosts.has(post.id) ? 'Saved' : 'Save'}</Text>
            </Pressable>
            <Pressable onPress={() => router.push(`/feeds/${post.id}`)}>
              <Text style={styles.action}>Comment</Text>
            </Pressable>
          </View>
        </View>
      ))}
      <PrimaryButton title="Create post" onPress={() => router.push('/feeds/create')} />
      <PrimaryButton title="My feeds" onPress={() => router.push('/feeds/my')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  author: { fontFamily: 'Barlow_700Bold', color: colors.textPrimary },
  body: { fontFamily: 'Barlow_400Regular', color: colors.textPrimary, lineHeight: 20 },
  poll: { gap: 4 },
  pollOpt: { fontFamily: 'Barlow_500Medium', color: colors.textSecondary, fontSize: fontSize.bodySmall },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { color: colors.actionPrimary, fontFamily: 'Barlow_600SemiBold', fontSize: fontSize.bodySmall },
});