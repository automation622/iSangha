import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Ellipse } from 'react-native-svg';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';

/**
 * Lotus pull-to-refresh: petals bloom live with pull distance (UI-thread
 * shared value from the scroller, negative overscroll = pull), then loop
 * gently while refreshing. Reduce Motion: static full bloom, no loop.
 */
export function LotusRefreshIndicator({
  refreshing,
  pullDistance = 0,
  scrollY,
}: {
  refreshing: boolean;
  pullDistance?: number;
  /** Scroller offset; negative values are the pull. Preferred over pullDistance. */
  scrollY?: SharedValue<number>;
}) {
  const { motion, reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const bloom = useSharedValue(0);
  const fallback = useSharedValue(pullDistance);
  useEffect(() => { fallback.value = pullDistance; }, [fallback, pullDistance]);
  const pull = useDerivedValue(() => {
    const raw = scrollY ? -scrollY.value : fallback.value;
    return Math.min(1, Math.max(0, raw / 80));
  }, [scrollY]);

  useEffect(() => {
    if (reduceMotion || !animActive) {
      cancelAnimation(bloom);
      bloom.value = refreshing ? 1 : 0;
      return;
    }
    if (refreshing) {
      bloom.value = withRepeat(withTiming(1, { duration: motion.duration.slower }), -1, true);
    } else {
      cancelAnimation(bloom);
      bloom.value = withSpring(0, motion.spring.gentle);
    }
    return () => cancelAnimation(bloom);
  }, [animActive, refreshing, reduceMotion, motion, bloom]);

  const style = useAnimatedStyle(() => {
    const v = refreshing || reduceMotion ? bloom.value : pull.value;
    return {
      opacity: v,
      transform: [{ scale: 0.6 + v * 0.4 }, { rotate: `${v * 24}deg` }],
      height: refreshing ? 44 : v * 44,
    };
  });
  return (
    <View style={{ alignItems: 'center' }} accessibilityLabel={refreshing ? 'Refreshing' : undefined}>
      <Animated.View style={[{ alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}>
        <Svg width={36} height={28} viewBox="0 0 36 28">
          <Ellipse cx="18" cy="10" rx="5" ry="9" fill="#305DC7" opacity="0.95" />
          <Ellipse cx="9" cy="15" rx="4.5" ry="8" fill="#3D6BE0" opacity="0.75" transform="rotate(-32 9 15)" />
          <Ellipse cx="27" cy="15" rx="4.5" ry="8" fill="#126B43" opacity="0.75" transform="rotate(32 27 15)" />
        </Svg>
      </Animated.View>
    </View>
  );
}
