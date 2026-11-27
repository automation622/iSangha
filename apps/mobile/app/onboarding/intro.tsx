import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { BrandGradient } from '../../components/brand/BrandGradient';
import { useTheme } from '../../lib/theme';

const slides = [
  {
    title: 'Unity in diversity, harmony in connection',
    body: 'A calm, inclusive sangha for emotional support and meditation practice.',
    emoji: '🪷',
  },
  {
    title: 'Connecting souls, bridging worlds',
    body: 'Join live circles anonymously. Karma feedback keeps the community accountable.',
    emoji: '🤝',
  },
  {
    title: 'Real stories, real connections',
    body: 'Soul Sync matches you with rooms that fit your energy and schedule.',
    emoji: '✨',
  },
];

export default function IntroScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const { spacing, fontSize, colors } = useTheme();
  const slide = slides[index];

  return (
    <OnboardingLayout
      footer={
        <PrimaryButton
          title={index < slides.length - 1 ? 'Continue' : 'Get started'}
          onPress={() => {
            if (index < slides.length - 1) setIndex(index + 1);
            else router.push('/onboarding/login');
          }}
        />
      }
    >
      <BrandGradient variant="rainbow" style={{ ...styles.hero, marginBottom: spacing.md }}>
        <Text style={styles.heroEmoji}>{slide.emoji}</Text>
      </BrandGradient>
      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading3, color: colors.textPrimary }}>
        {slide.title}
      </Text>
      <Text style={{ fontFamily: 'Barlow_400Regular', fontSize: fontSize.body, color: colors.textSecondary, lineHeight: 24 }}>
        {slide.body}
      </Text>
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i === index ? colors.actionPrimary : colors.border },
              i === index && styles.dotActive,
            ]}
          />
        ))}
      </View>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 180,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroEmoji: { fontSize: 48 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 28 },
});