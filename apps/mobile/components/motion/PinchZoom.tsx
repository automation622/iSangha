import type { ReactNode } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

/**
 * Pinch-to-zoom preview (share card, posters): scale follows the pinch
 * 1–2.5× with rubber-band past the cap, springs home on release with
 * velocity hand-off. Double-tap toggles 1×/1.8×. Reduce Motion: static.
 */
export function PinchZoom({ children }: { children: ReactNode }) {
  const { motion, reduceMotion } = useTheme();
  const scale = useSharedValue(1);
  const saved = useSharedValue(1);

  const pinch = Gesture.Pinch()
    .enabled(!reduceMotion)
    .onUpdate((e) => {
      const next = saved.value * e.scale;
      scale.value = next > 2.5 ? 2.5 + (next - 2.5) * 0.25 : Math.max(0.92, next);
    })
    .onEnd((e) => {
      saved.value = 1;
      scale.value = withSpring(1, { ...motion.spring.gentle, velocity: e.velocity });
    });

  const doubleTap = Gesture.Tap()
    .enabled(!reduceMotion)
    .numberOfTaps(2)
    .onEnd(() => {
      const target = saved.value > 1.2 ? 1 : 1.8;
      saved.value = target;
      scale.value = withSpring(target, motion.spring.gentle);
    });

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, doubleTap)}>
      <Animated.View style={style}>{children}</Animated.View>
    </GestureDetector>
  );
}
