import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, ViewStyle } from 'react-native';
import type { ArtVariant } from '../../lib/categoryArt';
import { ART_GRADIENTS } from '../../lib/categoryArt';

type Props = {
  variant?: ArtVariant;
  colors?: string[];
  style?: ViewStyle;
  children?: ReactNode;
};

export function BrandGradient({ variant = 'navy', colors, style, children }: Props) {
  const stops = (colors ?? [...ART_GRADIENTS[variant]]) as [string, string, ...string[]];
  return (
    <LinearGradient colors={stops} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ ...styles.fill, ...(style as object) }}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { overflow: 'hidden' },
});