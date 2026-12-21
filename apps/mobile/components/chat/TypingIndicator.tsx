import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

const STAGGER_MS = 140;
const CYCLE_MS = 1200;

function TypingDot({ index, reduceMotion }: { index: number; reduceMotion: boolean }) {
  const { colors } = useTheme();
  const o = useSharedValue(reduceMotion ? 1 : 0.35);

  useEffect(() => {
    if (reduceMotion) {
      o.value = 1;
      return;
    }
    o.value = withDelay(
      index * STAGGER_MS,
      withRepeat(
        withSequence(
          withTiming(1, { duration: STAGGER_MS, easing: Easing.out(Easing.quad) }),
          withTiming(0.35, { duration: STAGGER_MS, easing: Easing.in(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
  }, [index, o, reduceMotion]);

  const style = useAnimatedStyle(() => ({ opacity: o.value }));

  return (
    <Animated.View
      style={[
        {
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: colors.textSecondary as string,
        },
        style,
      ]}
    />
  );
}

export function TypingIndicator() {
  const { colors, radius, reduceMotion } = useTheme();

  return (
    <Animated.View
      entering={reduceMotion ? undefined : FadeIn.duration(160)}
      style={{
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: radius.lg,
        backgroundColor: colors.glassFillStrong as string,
        borderWidth: 1,
        borderColor: colors.separator as string,
      }}
      accessibilityLabel="Coach is typing"
    >
      {[0, 1, 2].map((i) => (
        <TypingDot key={i} index={i} reduceMotion={reduceMotion} />
      ))}
    </Animated.View>
  );
}