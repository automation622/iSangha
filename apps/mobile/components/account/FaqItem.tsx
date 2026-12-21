import { useState } from 'react';
import { View } from 'react-native';
import { useEffect } from 'react';
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { PressableScale, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export function FaqItem({ question, answer }: { question: string; answer: string }) {
  const { colors, motion, reduceMotion } = useTheme();
  const [open, setOpen] = useState(false);
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = reduceMotion
      ? open
        ? 1
        : 0
      : withTiming(open ? 1 : 0, { duration: motion.duration.fast });
  }, [motion.duration.fast, open, reduceMotion, rotation]);

  const chevron = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value * 180}deg` }],
  }));

  return (
    <PressableScale
      onPress={() => setOpen((v) => !v)}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
    >
      <Animated.View
        layout={
          reduceMotion
            ? undefined
            : LinearTransition.springify()
                .damping(motion.spring.sheet.damping)
                .stiffness(motion.spring.sheet.stiffness)
        }
      >
        <View style={{ paddingVertical: 12, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text variant="bodyStrong" style={{ flex: 1 }}>
              {question}
            </Text>
            <Animated.View style={chevron}>
              <Ionicons name="chevron-down" size={20} color={colors.textSecondary as string} />
            </Animated.View>
          </View>
          {open ? (
            <Text variant="callout" tone="secondary">
              {answer}
            </Text>
          ) : null}
        </View>
      </Animated.View>
    </PressableScale>
  );
}