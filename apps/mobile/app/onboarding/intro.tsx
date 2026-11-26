import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, colors, fontSize, spacing } from '@isangha/ui';

const slides = [
  {
    title: 'Unity in diversity, harmony in connection',
    body: 'Providing a safe, inclusive space for spiritual growth.',
  },
  {
    title: 'Connecting souls, bridging worlds',
    body: 'Share problems with like minded people anonymously.',
  },
  {
    title: 'Real stories, real connections',
    body: 'Feeling togetherness through mutual understanding.',
  },
];

export default function IntroScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const slide = slides[index];

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{slide.title}</Text>
      <Text style={styles.body}>{slide.body}</Text>
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
      <PrimaryButton
        title={index < slides.length - 1 ? 'Continue' : 'Get started'}
        onPress={() => {
          if (index < slides.length - 1) setIndex(index + 1);
          else router.push('/onboarding/login');
        }}
        style={styles.btn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.baseBlue1,
    padding: spacing.lg,
    justifyContent: 'flex-end',
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontFamily: 'Barlow_700Bold',
    fontSize: fontSize.heading2,
    color: colors.textPrimary,
  },
  body: {
    fontFamily: 'Barlow_400Regular',
    fontSize: fontSize.bodyLarge,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  dots: { flexDirection: 'row', gap: 8, marginVertical: spacing.md },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.actionPrimary, width: 28 },
  btn: { alignSelf: 'stretch' },
});