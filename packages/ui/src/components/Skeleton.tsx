import { useEffect } from 'react';
import { type DimensionValue, View, type ViewProps } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme';
import { useAppActive } from './useAppActive';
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
  const appActive = useAppActive();
  const o = useSharedValue(0.55);
  useEffect(() => {
    if (reduceMotion || !appActive) {
      cancelAnimation(o);
      o.value = 0.7;
      return;
    }
    o.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
    return () => cancelAnimation(o);
  }, [appActive, reduceMotion, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  const sweep = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion || !appActive) { cancelAnimation(sweep); sweep.value = 0; return; }
    sweep.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }), -1, false);
    return () => cancelAnimation(sweep);
  }, [appActive, reduceMotion, sweep]);
  const sweepStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(sweep.value, [0, 1], [-160, 320]) }],
    opacity: reduceMotion || !appActive ? 0 : 0.55,
  }));
  const br = typeof radius === 'number' ? radius : r[radius];
  return (
    <AnimatedView
      style={[
        { width, height, borderRadius: br, overflow: 'hidden', backgroundColor: colors.controlTrack as string },
        anim,
        style,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <AnimatedView style={[{ position: 'absolute', top: 0, bottom: 0, width: 120 }, sweepStyle]}>
        <LinearGradient colors={['transparent', 'rgba(255,255,255,0.65)', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
      </AnimatedView>
    </AnimatedView>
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