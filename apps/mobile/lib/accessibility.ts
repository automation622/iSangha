import { AccessibilityInfo, Platform } from 'react-native';

/** Accessibility helpers: announce, touch target, label composition. */
export const MIN_TOUCH_TARGET = 44;
export const hitSlopFor = (size: number) => {
  const pad = Math.max(0, Math.ceil((MIN_TOUCH_TARGET - size) / 2));
  return { top: pad, bottom: pad, left: pad, right: pad };
};
export function announce(message: string) {
  if (Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(message);
}
/** "Mute, currently on. Double tap to turn off" style labels. */
export const stateLabel = (label: string, on: boolean, onWord = 'on', offWord = 'off') =>
  `${label}, currently ${on ? onWord : offWord}`;
export const decorative = { accessible: false, importantForAccessibility: 'no-hide-descendants' as const };
export const headerProps = { accessibilityRole: 'header' as const };
