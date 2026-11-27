import React, { memo, useId } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../theme';
import type { AuroraVariant } from '../theme/types';

export interface AppBackgroundProps {
  variant?: AuroraVariant;
  scale?: number;
  drift?: boolean;
  style?: StyleProp<ViewStyle>;
}

function AuroraLayer({
  spec,
  scale,
  idPrefix,
}: {
  spec: { base: readonly [string, string]; blobs: readonly { color: string; opacity: number; cx: number; cy: number; r: number }[] };
  scale: number;
  idPrefix: string;
}) {
  const baseId = useId();
  const bgId = `${baseId}-bg`;
  const stops = spec.blobs.map((_, i) => `${baseId}-blob-${i}`);
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={bgId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={spec.base[0]} />
          <Stop offset="1" stopColor={spec.base[1]} />
        </LinearGradient>
        {spec.blobs.map((b, i) => (
          <RadialGradient key={stops[i]} id={stops[i]} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={b.color} stopOpacity={b.opacity} />
            <Stop offset="0.45" stopColor={b.color} stopOpacity={b.opacity * 0.45} />
            <Stop offset="1" stopColor={b.color} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      <Rect width="100" height="100" fill={`url(#${bgId})`} />
      {spec.blobs.map((b, i) => (
        <Circle
          key={`${idPrefix}-${i}`}
          cx={b.cx}
          cy={b.cy}
          r={b.r * scale}
          fill={`url(#${stops[i]})`}
        />
      ))}
    </Svg>
  );
}

function AppBackgroundImpl({ variant = 'default', scale = 1, style }: AppBackgroundProps) {
  const { colors, aurora } = useTheme();
  if (variant === 'none') {
    return (
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg as string }, style]}
      />
    );
  }
  const spec = aurora[variant === 'onboarding' ? 'onboarding' : variant === 'immersive' ? 'immersive' : 'default'];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]} accessible={false} importantForAccessibility="no-hide-descendants">
      <AuroraLayer spec={spec} scale={scale} idPrefix={variant} />
    </View>
  );
}

export const AppBackground = memo(AppBackgroundImpl);