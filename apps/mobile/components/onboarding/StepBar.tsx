import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

function Segment({ index, filled }: { index: number; filled: boolean }) {
  const { colors, motion, reduceMotion } = useTheme();
  const progress = useSharedValue(filled ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? filled
        ? 1
        : 0
      : withDelay(index * 40, withSpring(filled ? 1 : 0, motion.spring.snappy));
  }, [filled, index, motion.spring.snappy, progress, reduceMotion]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scaleX: progress.value }],
  }));

  return (
    <View
      style={{
        flex: 1,
        height: 3,
        borderRadius: 2,
        backgroundColor: colors.controlTrack as string,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={[
          {
            flex: 1,
            backgroundColor: colors.accent as string,
            transformOrigin: 'left',
          },
          style,
        ]}
      />
    </View>
  );
}

/** Two-step progress for the signup -> verify flow. */
export function StepBar({ steps, active }: { steps: string[]; active: number }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: steps.length, now: active + 1 }}
      style={{ gap: 8, marginBottom: 20 }}
    >
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {steps.map((step, i) => (
          <Segment key={step} index={i} filled={i <= active} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {steps.map((step, i) => (
          <Text
            key={step}
            variant="caption"
            style={{ color: i <= active ? (colors.textAccent as string) : (colors.textTertiary as string) }}
          >
            {step}
          </Text>
        ))}
      </View>
    </View>
  );
}
