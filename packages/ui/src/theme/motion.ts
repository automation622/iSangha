import type { WithDecayConfig, WithSpringConfig } from 'react-native-reanimated';
import { bezierEasing, tokens } from './tokens';

/**
 * Static motion presets, sourced from design/design-tokens.json.
 *
 * Components that run outside a React render (module-level spring configs,
 * helper functions) can import these directly. Components inside a render
 * should prefer `useTheme().motion`, which is the same data.
 */
const springs = tokens.motion.spring as Record<string, WithSpringConfig>;

export const spring = {
  press: springs.press,
  snappy: springs.snappy,
  gentle: springs.gentle,
  bouncy: springs.bouncy,
  sheet: springs.sheet,
  celebrate: springs.celebrate,
  /** Slow, weighty entrance for heroes/cards: damping 16, stiffness 120. */
  float: springs.float,
  /** Overshooting micro-pop for badges/reactions: damping 12, stiffness 340. */
  pop: springs.pop,
} as Record<
  'press' | 'snappy' | 'gentle' | 'bouncy' | 'sheet' | 'celebrate' | 'float' | 'pop',
  WithSpringConfig
>;

/**
 * Canonical fling physics. Spread into withDecay({ velocity, ...decay })
 * (multiply velocity by decay.velocityFactor first if a surface needs a
 * calmer/heavier throw); deceleration is the single friction value every
 * gesture surface shares so flicks feel identical app-wide.
 */
export const decay = tokens.motion.decay as WithDecayConfig & { velocityFactor: number };

export const duration = tokens.motion.duration as Record<string, number>;

/**
 * Material 3 easing set. Emphasized is the expressive default for container
 * transforms and shared-axis movement; its decelerate/accelerate pair splits
 * incoming and outgoing elements so they do not move as one flat crossfade.
 */
export const easing = {
  /** Strong ease-out (Emil/Expo): entering/exiting UI. Never ease-in. */
  easeOut: bezierEasing('easeOut'),
  /** On-screen movement/morphing. */
  easeInOut: bezierEasing('easeInOut'),
  /** iOS sheet curve. */
  sheet: bezierEasing('sheet'),
  emphasized: bezierEasing('emphasized'),
  emphasizedDecelerate: bezierEasing('emphasizedDecelerate'),
  emphasizedAccelerate: bezierEasing('emphasizedAccelerate'),
  standard: bezierEasing('standard'),
  standardDecelerate: bezierEasing('standardDecelerate'),
  standardAccelerate: bezierEasing('standardAccelerate'),
};

export const stagger = tokens.motion.stagger as {
  delay: number;
  max: number;
  translateY: number;
};

/** Delay for the nth item; items past the cap share the last slot. */
export function staggerDelay(index: number, reduced = false): number {
  if (reduced) return 0;
  return Math.min(index, stagger.max - 1) * stagger.delay;
}
