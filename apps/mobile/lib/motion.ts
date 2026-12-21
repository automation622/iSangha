import { Easing, type WithSpringConfig } from 'react-native-reanimated';

export const springSnappy: WithSpringConfig = {
  damping: 18,
  stiffness: 220,
  mass: 0.8,
};

export const springSoft: WithSpringConfig = {
  damping: 22,
  stiffness: 160,
  mass: 1,
};

export const springCelebration: WithSpringConfig = {
  damping: 12,
  stiffness: 140,
  mass: 0.9,
};

export const timingStandard = {
  duration: 280,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

/** Calm Glass v2.0.0 — `motion.easing` from design tokens */
export const easeStandard = Easing.bezier(0.2, 0, 0, 1);
export const easeEnter = Easing.bezier(0, 0, 0.2, 1);

export function staggerDelay(index: number, reduced: boolean) {
  return reduced ? 0 : index * 55;
}