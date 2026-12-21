import React from 'react';
import { type ViewProps } from 'react-native';
import Animated, {
  makeMutable,
  withSpring,
  withTiming,
  type EntryExitAnimationFunction,
} from 'react-native-reanimated';
import { easeStandard, springFloat } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

export type SharedAxisDirection = 1 | -1;

/**
 * Direction of the step flow currently on screen.
 *
 * This has to live outside the component instance: when the step key changes,
 * the outgoing view unmounts without re-rendering, so an exiting animation
 * built from its own (stale) `direction` prop would exit towards the side it
 * entered from — on Back, the old step would slide left while the new one
 * also arrives from the left. The incoming step renders before the outgoing
 * exit starts, so writing the direction during render lets both the entering
 * and exiting worklets read the *navigation* direction and move the same way,
 * which is the shared-axis pattern.
 *
 * Consequence: one active SharedAxis step flow at a time. Two independent
 * flows mounted simultaneously would share this direction (last render wins).
 */
const activeDirection = makeMutable<SharedAxisDirection>(1);

export interface SharedAxisProps extends ViewProps {
  /** 1 = forward (enter from the right), -1 = back (enter from the left). */
  direction?: SharedAxisDirection;
  /** Horizontal travel in px. Defaults to the shared-axis 16. */
  distance?: number;
  children: React.ReactNode;
}

/**
 * Direction-aware shared-axis transition for step flows.
 *
 * Key it by step (`key={step}`) so each step remounts: the incoming step
 * fades in while translating `distance`px → 0 from the navigation side, the
 * outgoing step fades out translating 0 → `-distance`px, both over
 * `duration.base` (260ms) on the standard easing. Transform/opacity only.
 *
 * Reduce Motion: opacity only, over `duration.instant` (90ms), no travel.
 */
export function SharedAxis({
  direction = 1,
  distance = 32,
  children,
  style,
  ...rest
}: SharedAxisProps) {
  const { motion, reduceMotion } = useTheme();

  // Render-time write, deliberately not an effect: the incoming step must
  // publish the navigation direction before the outgoing step's exiting
  // animation is evaluated during commit. See `activeDirection` above.
  activeDirection.value = direction;

  const duration = reduceMotion ? motion.duration.instant : motion.duration.base;
  const offset = reduceMotion ? 0 : distance;

  const entering: EntryExitAnimationFunction = () => {
    'worklet';
    return {
      initialValues: {
        opacity: 0,
        transform: [{ translateX: activeDirection.value * offset }, { scale: reduceMotion ? 1 : 0.985 }],
      },
      animations: {
        opacity: withTiming(1, { duration, easing: easeStandard }),
        transform: [
          { translateX: reduceMotion ? withTiming(0, { duration }) : withSpring(0, springFloat) },
          { scale: reduceMotion ? withTiming(1, { duration }) : withSpring(1, springFloat) },
        ],
      },
    };
  };

  const exiting: EntryExitAnimationFunction = () => {
    'worklet';
    return {
      initialValues: {
        opacity: 1,
        transform: [{ translateX: 0 }, { scale: 1 }],
      },
      animations: {
        opacity: withTiming(0, { duration, easing: easeStandard }),
        transform: [
          { translateX: withTiming(-activeDirection.value * offset, { duration, easing: easeStandard }) },
          { scale: withTiming(reduceMotion ? 1 : 0.985, { duration, easing: easeStandard }) },
        ],
      },
    };
  };

  return (
    <Animated.View entering={entering} exiting={exiting} style={style} {...rest}>
      {children}
    </Animated.View>
  );
}
