import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';

const STAGGER_MS = 120;
const WAVE_MS = 420;

function TypingDot({ index, reduceMotion }: { index: number; reduceMotion: boolean }) {
  const { colors } = useTheme();
  const animActive = useAnimationActive();
  const o = useSharedValue(reduceMotion ? 1 : 0.35);
  const y = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || !animActive) {
      cancelAnimation(o);
      cancelAnimation(y);
      o.value = 1;
      y.value = 0;
      return;
    }
    o.value = withDelay(
      index * STAGGER_MS,
      withRepeat(
        withSequence(
          withTiming(1, { duration: WAVE_MS / 2, easing: Easing.out(Easing.quad) }),
          withTiming(0.35, { duration: WAVE_MS / 2, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
    y.value = withDelay(
      index * STAGGER_MS,
      withRepeat(
        withSequence(
          withTiming(-3, { duration: WAVE_MS / 2, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: WAVE_MS / 2, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
    return () => {
      cancelAnimation(o);
      cancelAnimation(y);
    };
  }, [animActive, index, o, reduceMotion, y]);

  const style = useAnimatedStyle(() => ({ opacity: o.value, transform: [{ translateY: y.value }] }));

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
      exiting={reduceMotion ? undefined : FadeOut.duration(90)}
      layout={reduceMotion ? undefined : LinearTransition.springify().damping(24).stiffness(220)}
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