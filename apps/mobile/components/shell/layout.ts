import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/theme';

export const NAV_BAR_HEIGHT = 46;
export const TAB_BAR_HEIGHT = 56;

export function useTabBarBottom(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom - 6, 14);
}

export function useTabBarClearance(): number {
  return TAB_BAR_HEIGHT + useTabBarBottom() + 24;
}

export function useActionBarClearance(measured?: number): number {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const h = measured ?? theme.layout.actionBarHeight + insets.bottom;
  return h + 24;
}