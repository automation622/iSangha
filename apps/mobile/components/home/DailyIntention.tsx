import { View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { GlassSurface, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

const QUOTES = [
  'Rest is part of the practice.',
  'Breathe in calm. Breathe out what you don\'t need.',
  "You don't have to carry it all today.",
  'Small steps still move you forward.',
  'Listen to understand, not to fix.',
  'Be as kind to yourself as you are to others.',
  'You belong here, exactly as you are.',
];

export function DailyIntention() {
  const { motion, reduceMotion } = useTheme();
  const day = new Date().getDay();
  const quote = QUOTES[day] ?? QUOTES[0];
  return (
    <Animated.View
      entering={
        reduceMotion
          ? undefined
          : FadeInUp.delay(Math.min(5, 5) * 40)
              .springify()
              .damping(motion.spring.snappy.damping)
              .stiffness(motion.spring.snappy.stiffness)
      }
    >
    <GlassSurface level="subtle" radius="xl" padding={20}>
      <Text variant="overline" tone="tertiary">
        A thought for today
      </Text>
      <View style={{ marginTop: 8 }}>
        <Text variant="title3" tone="secondary">
          {quote}
        </Text>
      </View>
    </GlassSurface>
    </Animated.View>
  );
}