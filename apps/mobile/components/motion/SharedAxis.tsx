import React, { useEffect } from 'react';
import { type ViewProps } from 'react-native';
import Animated, {
  makeMutable,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type EntryExitAnimationFunction,
} from 'react-native-reanimated';
import {
  duration as motionDuration,
  easeEmphasized,
  easeEmphasizedAccelerate,
  easeEmphasizedDecelerate,
  staggerDelay,
} from '../../lib/motion';
import { useTheme } from '../../lib/theme';

export type SharedAxisDirection = 1 | -1;
export type SharedAxisAxis = 'x' | 'y' | 'z';

/**
 * Direction/axis of the step flow currently on screen.
 *
 * These live outside the component instance: when the step key changes, the
 * outgoing view unmounts without re-rendering, so an exiting animation built
 * from its own (stale) props would exit towards the side it entered from.
 * The incoming step renders before the outgoing exit starts, so writing
 * during render lets both worklets read the *navigation* direction/axis.
 *
 * Consequence: one active keyed SharedAxis flow at a time. Static entrances
 * should use SharedAxisEntrance below, which owns its own shared value.
 */
const activeDirection = makeMutable<SharedAxisDirection>(1);
const activeAxis = makeMutable<SharedAxisAxis>('x');

export interface SharedAxisProps extends ViewProps {
  /** 1 = forward (enter from the right/bottom), -1 = back. */
  direction?: SharedAxisDirection;
  /** M3 shared-axis orientation. Z is the scale/fade depth axis. */
  axis?: SharedAxisAxis;
  /** Travel in px for X/Y. M3 specifies 30dp; Z ignores it. */
  distance?: number;
  /** Entrance delay in ms (settings-style stagger). Exits never delay. */
  delay?: number;
  children: React.ReactNode;
}

/**
 * Material 3 shared-axis transition for keyed step flows.
 *
 * Key it by step (`key={step}`): the incoming element travels 30dp on the
 * emphasized curve while fading in over the last 210ms; the outgoing element
 * travels the same direction and fades out in the first 90ms. That split is
 * what separates shared-axis from a plain crossfade. Transform/opacity only.
 *
 * Reduce Motion: opacity only over `duration.instant`, no travel or scale.
 */
export function SharedAxis({
  direction = 1,
  axis = 'x',
  distance = 30,
  delay = 0,
  children,
  style,
  ...rest
}: SharedAxisProps) {
  const { motion, reduceMotion } = useTheme();

  // Render-time write, deliberately not an effect: the incoming step must
  // publish direction/axis before the outgoing exit is evaluated in commit.
  activeDirection.value = direction;
  activeAxis.value = axis;

  const total = reduceMotion ? motion.duration.instant : motion.duration.sharedAxis;
  const outMs = reduceMotion ? total : motion.duration.fadeThroughOut;
  const inMs = reduceMotion ? total : Math.max(0, total - outMs);
  const offset = reduceMotion || axis === 'z' ? 0 : distance;

  const entering: EntryExitAnimationFunction = () => {
    'worklet';
    const dir = activeDirection.value;
    const ax = activeAxis.value;
    const fromScale = reduceMotion ? 1 : ax === 'z' ? 0.92 : 0.985;
    return {
      initialValues: {
        opacity: 0,
        transform: [
          { translateX: ax === 'x' ? dir * offset : 0 },
          { translateY: ax === 'y' ? dir * offset : 0 },
          { scale: fromScale },
        ],
      },
      animations: {
        opacity: withDelay(
          delay + (reduceMotion ? 0 : outMs),
          withTiming(1, { duration: inMs, easing: easeEmphasizedDecelerate }),
        ),
        transform: [
          {
            translateX: withDelay(
              delay,
              withTiming(0, { duration: total, easing: easeEmphasized }),
            ),
          },
          {
            translateY: withDelay(
              delay,
              withTiming(0, { duration: total, easing: easeEmphasized }),
            ),
          },
          {
            scale: withDelay(
              delay,
              withTiming(1, { duration: total, easing: easeEmphasized }),
            ),
          },
        ],
      },
    };
  };

  const exiting: EntryExitAnimationFunction = () => {
    'worklet';
    const dir = activeDirection.value;
    const ax = activeAxis.value;
    return {
      initialValues: {
        opacity: 1,
        transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }],
      },
      animations: {
        opacity: withTiming(0, { duration: outMs, easing: easeEmphasizedAccelerate }),
        transform: [
          {
            translateX: withTiming(ax === 'x' ? -dir * offset : 0, {
              duration: total,
              easing: easeEmphasizedAccelerate,
            }),
          },
          {
            translateY: withTiming(ax === 'y' ? -dir * offset : 0, {
              duration: total,
              easing: easeEmphasizedAccelerate,
            }),
          },
          {
            scale: withTiming(reduceMotion ? 1 : ax === 'z' ? 1.06 : 0.985, {
              duration: total,
              easing: easeEmphasizedAccelerate,
            }),
          },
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

/**
 * Layout-stable shared-axis entrance for static section lists (Settings).
 *
 * Unlike the keyed transition above this is not a Reanimated layout
 * animation, so sections stay in flow on web and cannot collapse/overlap
 * while entering. Sections arrive on the Y axis with the same 30dp travel,
 * 90/210 fade split and emphasized easing, staggered by index.
 */
export function SharedAxisEntrance({
  index = 0,
  direction = 1,
  axis = 'y',
  distance = 30,
  children,
  style,
  ...rest
}: ViewProps & {
  index?: number;
  direction?: SharedAxisDirection;
  axis?: Exclude<SharedAxisAxis, 'z'>;
  distance?: number;
  children: React.ReactNode;
}) {
  const { reduceMotion } = useTheme();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    progress.value = withDelay(
      staggerDelay(index, false),
      withTiming(1, {
        duration: motionDuration.sharedAxis,
        easing: easeEmphasized,
      }),
    );
  }, [index, progress, reduceMotion]);

  const anim = useAnimatedStyle(() => {
    const p = progress.value;
    // Fade-through split inside one progress value: stay transparent for
    // the first 90ms of the 300ms travel, then fade in over 210ms.
    const fadeStart = motionDuration.fadeThroughOut / motionDuration.sharedAxis;
    const opacity = reduceMotion ? 1 : Math.min(1, Math.max(0, (p - fadeStart) / (1 - fadeStart)));
    const travel = reduceMotion ? 0 : direction * distance * (1 - p);
    return {
      opacity,
      transform: [
        { translateX: axis === 'x' ? travel : 0 },
        { translateY: axis === 'y' ? travel : 0 },
        { scale: reduceMotion ? 1 : 0.985 + 0.015 * p },
      ],
    };
  });

  return (
    <Animated.View style={[style, anim]} {...rest}>
      {children}
    </Animated.View>
  );
}
