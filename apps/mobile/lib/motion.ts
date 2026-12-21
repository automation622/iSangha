/**
 * Thin re-export of the canonical motion tokens in @isangha/ui, plus the
 * shared entering/exiting/layout builders every screen uses so cascades,
 * removals and reflows feel identical app-wide.
 *
 * Do not add numbers here. The single source of truth is
 * design/design-tokens.json -> packages/ui/src/theme/motion.ts.
 */
import {
  Easing,
  FadeInDown,
  FadeOut,
  FadeOutDown,
  FadeOutUp,
  LinearTransition,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';
import {
  decay,
  duration,
  easing,
  spring,
  stagger,
  staggerDelay as baseStaggerDelay,
} from '@isangha/ui';

export { decay, duration, easing, spring, stagger };

export const springSnappy = spring.snappy;
export const springSoft = spring.gentle;
export const springBouncy = spring.bouncy;
export const springSheet = spring.sheet;
export const springPress = spring.press;
export const springCelebration = spring.celebrate;
/** Weighty hero/card entrance (damping 16, stiffness 120). */
export const springFloat = spring.float;
/** Overshooting micro-pop (damping 12, stiffness 340). */
export const springPop = spring.pop;

export const easeEmphasized = easing.emphasized;
export const easeEmphasizedDecelerate = easing.emphasizedDecelerate;
export const easeEmphasizedAccelerate = easing.emphasizedAccelerate;
export const easeStandard = easing.standard;
export const easeEnter = Easing.bezier(0, 0, 0.2, 1);
export const easeExit = Easing.bezier(0.4, 0, 1, 1);

export const timingStandard = { duration: duration.base, easing: easeStandard };
export const timingMicro = { duration: duration.fast, easing: easeStandard };
export const timingHero = { duration: duration.slower, easing: easeEnter };
/** M3 container transform: one emphasized curve for the whole morph. */
export const timingContainerTransform = {
  duration: duration.containerTransform,
  easing: easeEmphasized,
};
/** M3 fade-through / shared-axis total duration (90ms out, 210ms in). */
export const timingFadeThrough = { duration: duration.fadeThrough, easing: easeEmphasized };
export const timingSharedAxis = { duration: duration.sharedAxis, easing: easeEmphasized };

export function staggerDelay(index: number, reduced: boolean) {
  return baseStaggerDelay(index, reduced);
}

/**
 * Cascade entrance for the nth section/card: rises on the float spring,
 * 40ms stagger capped by the stagger token. Returns undefined under
 * Reduce Motion so content is simply present.
 */
export function entrance(index: number, reduced = false) {
  if (reduced) return undefined;
  return FadeInDown.delay(staggerDelay(index, false))
    .springify()
    .damping(spring.float.damping ?? 16)
    .stiffness(spring.float.stiffness ?? 120)
    .mass(spring.float.mass ?? 1);
}

/** Matching exit: sinks and fades on the exit curve, never springs out. */
export function exit(reduced = false) {
  if (reduced) return undefined;
  return FadeOutDown.duration(duration.fast).easing(easeExit);
}

/** Pop entrance for badges, reactions and empty-state art. */
export function popEntrance(reduced = false) {
  if (reduced) return undefined;
  return ZoomIn.springify()
    .damping(spring.pop.damping ?? 12)
    .stiffness(spring.pop.stiffness ?? 340)
    .mass(spring.pop.mass ?? 1);
}

export function popExit(reduced = false) {
  if (reduced) return undefined;
  return ZoomOut.duration(duration.fast).easing(easeExit);
}

/**
 * Layout reflow (filter changes, expand/collapse, list removal) on the
 * sheet spring — one physics for every reflow in the app.
 */
export function layoutTransition(reduced = false) {
  if (reduced) return undefined;
  return LinearTransition.springify()
    .damping(spring.sheet.damping ?? 24)
    .stiffness(spring.sheet.stiffness ?? 220)
    .mass(spring.sheet.mass ?? 1);
}

/** Plain fade exit for banners/toasts/typing — 90ms accelerate, no sink. */
export function fadeExit(reduced = false) {
  if (reduced) return undefined;
  return FadeOut.duration(duration.instant).easing(easeExit);
}

/** Upward exit for items leaving the top of a stack (toasts, live pill). */
export function exitUp(reduced = false) {
  if (reduced) return undefined;
  return FadeOutUp.duration(duration.fast).easing(easeExit);
}

/** Chip/filter removal: shrink-pop out so rails reflow around the gap. */
export function chipExit(reduced = false) {
  if (reduced) return undefined;
  return ZoomOut.duration(duration.instant).easing(easeExit);
}
