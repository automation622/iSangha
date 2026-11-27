import { useEffect } from 'react';
import { type DimensionValue, View, type ViewProps } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme';
import type { RadiusToken, TypeVariant } from '../theme/types';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: RadiusToken | number;
  style?: ViewProps['style'];
}

export interface SkeletonTextProps {
  lines?: number;
  variant?: TypeVariant;
  lastLineWidth?: DimensionValue;
}

export interface SkeletonCardProps {
  height?: number;
  withAvatar?: boolean;
  lines?: number;
}

const AnimatedView = Animated.createAnimatedComponent(View);

export function Skeleton({ width = '100%', height = 16, radius = 'sm', style }: SkeletonProps) {
  const { colors, radius: r, reduceMotion } = useTheme();
  const o = useSharedValue(0.55);
  useEffect(() => {
    if (reduceMotion) {
      o.value = 0.7;
      return;
    }
    o.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [reduceMotion, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  const br = typeof radius === 'number' ? radius : r[radius];
  return (
    <AnimatedView
      style={[
        { width, height, borderRadius: br, backgroundColor: colors.controlTrack as string },
        anim,
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}

export function SkeletonText({ lines = 3, variant = 'body', lastLineWidth = '60%' }: SkeletonTextProps) {
  const { type } = useTheme();
  const lh = type[variant].lineHeight;
  return (
    <View style={{ gap: 8 }}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} height={lh} width={i === lines - 1 ? lastLineWidth : '100%'} />
      ))}
    </View>
  );
}

export function SkeletonCard({ height = 160, withAvatar, lines = 2 }: SkeletonCardProps) {
  return (
    <View style={{ gap: 12 }}>
      {withAvatar ? <Skeleton width={40} height={40} radius="pill" /> : null}
      <Skeleton height={height} radius="xl" />
      <SkeletonText lines={lines} />
    </View>
  );
}