import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { easeStandard } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

function Segment({ index, filled, active }: { index: number; filled: boolean; active: boolean }) {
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

  const dot = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    dot.value = reduceMotion
      ? active
        ? 1
        : 0
      : withSpring(active ? 1 : 0, motion.spring.bouncy);
  }, [active, dot, motion.spring.bouncy, reduceMotion]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: dot.value,
    transform: [{ scale: 0.4 + dot.value * 0.6 }],
  }));

  return (
    <View
      style={{
        flex: 1,
        height: 3,
        borderRadius: 2,
        backgroundColor: colors.controlTrack as string,
      }}
    >
      <Animated.View
        style={[
          {
            flex: 1,
            backgroundColor: colors.accent as string,
            borderRadius: 2,
            transformOrigin: 'left',
          },
          style,
        ]}
      />
      {/* Active-step dot pops in on the bouncy spring at the segment start. */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            left: 0,
            top: -2.5,
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.accent as string,
          },
          dotStyle,
        ]}
      />
    </View>
  );
}

function StepLabel({ label, state }: { label: string; state: 'done' | 'active' | 'todo' }) {
  const { colors, motion, reduceMotion, type } = useTheme();
  const target = state === 'todo' ? 0 : 1;
  const progress = useSharedValue(target);

  useEffect(() => {
    progress.value = reduceMotion
      ? target
      : withTiming(target, { duration: motion.duration.fast, easing: easeStandard });
  }, [motion.duration.fast, progress, reduceMotion, target]);

  const style = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [colors.textTertiary as string, colors.textAccent as string],
    ),
  }));

  return (
    <Animated.Text
      style={[
        {
          fontFamily: type.caption.fontFamily,
          fontSize: type.caption.fontSize,
          lineHeight: type.caption.lineHeight,
          letterSpacing: type.caption.letterSpacing,
        },
        style,
      ]}
    >
      {label}
    </Animated.Text>
  );
}

/** Two-step progress for the signup -> verify flow. */
export function StepBar({ steps, active }: { steps: string[]; active: number }) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: steps.length, now: active + 1 }}
      style={{ gap: 8, marginBottom: 20 }}
    >
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {steps.map((step, i) => (
          <Segment key={step} index={i} filled={i < active} active={i === active} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {steps.map((step, i) => (
          <StepLabel
            key={step}
            label={step}
            state={i < active ? 'done' : i === active ? 'active' : 'todo'}
          />
        ))}
      </View>
    </View>
  );
}
