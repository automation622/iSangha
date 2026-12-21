import { useWindowDimensions } from 'react-native';
import { useTheme } from './theme';

/** 4pt scale: 16 on narrow phones, 20 on typical iPhone width. */
export function useContentGutter(): number {
  const { width } = useWindowDimensions();
  const { layout } = useTheme();
  if (width < 340) return 16;
  if (width < 380) return 18;
  return layout.gutter;
}