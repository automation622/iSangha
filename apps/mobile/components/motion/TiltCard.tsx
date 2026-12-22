import type { ReactNode } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useTheme } from '../../lib/theme';
import { playHaptic } from '../../lib/haptics';

/**
 * Gesture polish: card tilts toward the finger (max 5deg), lifts with a
 * soft shadow-feel scale, springs home on release. Tap still passes to
 * children. Reduce Motion = plain wrapper.
 */
export function TiltCard({ children }: { children: ReactNode }) {
  const { motion, reduceMotion } = useTheme();
  const rx = useSharedValue(0); const ry = useSharedValue(0); const scale = useSharedValue(1);

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12]).activeOffsetY([-12, 12])
    .onBegin(() => { scale.value = withSpring(1.015, motion.spring.snappy); scheduleOnRN(playHaptic, 'select'); })
    .onUpdate((e) => {
      ry.value = Math.max(-5, Math.min(5, e.translationX / 14));
      rx.value = Math.max(-5, Math.min(5, -e.translationY / 14));
    })
    .onFinalize(() => {
      rx.value = withSpring(0, motion.spring.bouncy);
      ry.value = withSpring(0, motion.spring.bouncy);
      scale.value = withSpring(1, motion.spring.snappy);
    });

  const style = useAnimatedStyle(() => ({
    transform: [
      { perspective: 800 },
      { rotateX: `${rx.value}deg` }, { rotateY: `${ry.value}deg` },
      { scale: scale.value },
    ],
  }));

  if (reduceMotion) return <>{children}</>;
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={style}>{children}</Animated.View>
    </GestureDetector>
  );
}
