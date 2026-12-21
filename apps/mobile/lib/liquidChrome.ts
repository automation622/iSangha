import { makeMutable } from 'react-native-reanimated';

/**
 * Liquid-glass chrome coordination.
 * Screen writes the active scroll offset here (UI thread) so chrome that
 * lives outside the screen — floating tab capsule, header, composer —
 * can shrink, morph and dim in sync without React re-renders.
 */
export const chromeScrollY = makeMutable(0);

/** Concentric radii: outer = inner + inset, so nested glass curves align. */
export const LIQUID = {
  tabOuterRadius: 34,
  tabInset: 6,
  tabPillRadius: 28, // 34 - 6
  headerOuterRadius: 28,
  headerInset: 6,
  headerPillRadius: 22, // 28 - 6
  composerOuterRadius: 32,
  composerInset: 6,
  composerButtonRadius: 26, // 32 - 6
  shrinkStart: 24,
  shrinkEnd: 180,
} as const;
