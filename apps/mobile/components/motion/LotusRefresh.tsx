import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Ellipse } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

/** Lotus pull-to-refresh indicator: petals bloom while refreshing. */
export function LotusRefreshIndicator({ refreshing, pullDistance = 0 }: { refreshing: boolean; pullDistance?: number }) {
  const { motion, reduceMotion } = useTheme();
  const bloom = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) { bloom.value = refreshing ? 1 : 0; return; }
    if (refreshing) {
      bloom.value = withRepeat(withTiming(1, { duration: motion.duration.slower }), -1, true);
    } else {
      cancelAnimation(bloom);
      bloom.value = withSpring(Math.min(1, Math.max(0, pullDistance / 80)), motion.spring.gentle);
    }
    return () => cancelAnimation(bloom);
  }, [refreshing, pullDistance, reduceMotion, motion, bloom]);
  const style = useAnimatedStyle(() => ({
    opacity: bloom.value,
    transform: [{ scale: 0.6 + bloom.value * 0.4 }, { rotate: `${bloom.value * 24}deg` }],
  }));
  if (!refreshing && pullDistance <= 0) return null;
  return (
    <View style={{ alignItems: 'center', paddingVertical: 8 }} accessibilityLabel={refreshing ? 'Refreshing' : undefined}>
      <Animated.View style={style}>
        <Svg width={36} height={28} viewBox="0 0 36 28">
          <Ellipse cx="18" cy="10" rx="5" ry="9" fill="#305DC7" opacity="0.95" />
          <Ellipse cx="9" cy="15" rx="4.5" ry="8" fill="#3D6BE0" opacity="0.75" transform="rotate(-32 9 15)" />
          <Ellipse cx="27" cy="15" rx="4.5" ry="8" fill="#126B43" opacity="0.75" transform="rotate(32 27 15)" />
        </Svg>
      </Animated.View>
    </View>
  );
}
