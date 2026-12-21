import type { WithSpringConfig } from 'react-native-reanimated';
import { tokens } from './tokens';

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
} as Record<'press' | 'snappy' | 'gentle' | 'bouncy' | 'sheet' | 'celebrate', WithSpringConfig>;

export const duration = tokens.motion.duration as Record<string, number>;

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
