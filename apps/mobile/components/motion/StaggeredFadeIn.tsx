import React, { useEffect } from 'react';
import { type ViewProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { exit, layoutTransition, stagger, staggerDelay } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

/**
 * Entrance for a list or form item: fade + 8px rise on the float spring,
 * 40ms stagger capped at 6.
 *
 * Deliberately not a layout animation (`entering=`): those take the item out of
 * flow on web, which collapses cards and overlaps absolutely positioned art.
 * This animates only opacity and transform, so layout is stable everywhere.
 */
export function StaggeredFadeIn({
  index,
  delayMs,
  children,
  style,
  animateExit = false,
  ...rest
}: ViewProps & { index: number; delayMs?: number; animateExit?: boolean; children: React.ReactNode }) {
  const { motion, reduceMotion } = useTheme();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? 1
      : withDelay(delayMs ?? staggerDelay(index, false), withSpring(1, motion.spring.float ?? motion.spring.snappy));
  }, [delayMs, index, motion.spring.float, motion.spring.snappy, progress, reduceMotion]);

  const anim = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * stagger.translateY }],
  }));

  return (
    <Animated.View style={[style, anim]} exiting={animateExit ? exit(reduceMotion) : undefined} layout={animateExit ? layoutTransition(reduceMotion) : undefined} {...rest}>
      {children}
    </Animated.View>
  );
}
