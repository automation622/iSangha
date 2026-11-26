import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@isangha/ui';
import { AnimatedPressable } from './motion/AnimatedPressable';
import { useTheme } from '../lib/theme';
import type { MoodLevel } from '../lib/aiClient';

type Props = { mood: MoodLevel | null; snippet?: string };

export function AiGuideCard({ mood, snippet }: Props) {
  const router = useRouter();
  const { colors, fontSize, spacing } = useTheme();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel="Open AI guide"
      onPress={() => router.push('/guide')}
      style={[
        styles.card,
        {
          backgroundColor: colors.baseBlue2,
          borderColor: colors.border,
          padding: spacing.md,
        },
      ]}
    >
      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
        Your sangha guide
      </Text>
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, lineHeight: 20 }}>
        {snippet ??
          (mood
            ? `I see you're feeling ${mood}. Ask for rooms, practices, or courses tuned to you.`
            : 'Check in with your mood, then chat for personalized next steps.')}
      </Text>
      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
        <PrimaryButton title="Open guide" onPress={() => router.push('/guide')} style={{ flex: 1 }} />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, gap: 8 },
});