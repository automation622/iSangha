import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import type { ViewStyle } from 'react-native';
import { useTheme, type CoverVariant } from '@isangha/ui';
import type { ArtVariant } from '../../lib/categoryArt';

const MAP: Record<ArtVariant, CoverVariant> = {
  navy: 'night',
  rainbow: 'lavender',
  calm: 'lavender',
  stress: 'ocean',
  grief: 'dusk',
  practice: 'ocean',
  course: 'dawn',
  feed: 'ocean',
};

type Props = {
  variant?: ArtVariant;
  colors?: string[];
  style?: ViewStyle;
  children?: ReactNode;
};

export function BrandGradient({ variant = 'navy', colors, style, children }: Props) {
  const { cover } = useTheme();
  const stops = colors ?? [...cover[MAP[variant] ?? 'night']];
  return (
    <LinearGradient colors={stops as [string, string, ...string[]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ overflow: 'hidden' }, style]}>
      {children}
    </LinearGradient>
  );
}