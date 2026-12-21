/**
 * Thin re-export of the canonical motion tokens in @isangha/ui.
 *
 * Do not add numbers here. The single source of truth is
 * design/design-tokens.json -> packages/ui/src/theme/motion.ts.
 */
import { Easing } from 'react-native-reanimated';
import {
  duration,
  spring,
  stagger,
  staggerDelay as baseStaggerDelay,
} from '@isangha/ui';

export { duration, spring, stagger };

export const springSnappy = spring.snappy;
export const springSoft = spring.gentle;
export const springBouncy = spring.bouncy;
export const springSheet = spring.sheet;
export const springPress = spring.press;
export const springCelebration = spring.celebrate;

export const easeStandard = Easing.bezier(0.2, 0, 0, 1);
export const easeEnter = Easing.bezier(0, 0, 0.2, 1);
export const easeExit = Easing.bezier(0.4, 0, 1, 1);

export const timingStandard = { duration: duration.base, easing: easeStandard };
export const timingMicro = { duration: duration.fast, easing: easeStandard };
export const timingHero = { duration: duration.slower, easing: easeEnter };

export function staggerDelay(index: number, reduced: boolean) {
  return baseStaggerDelay(index, reduced);
}
