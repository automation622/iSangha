import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useTheme } from '../theme';

const CORE_CENTER_LIGHT = '#FFFFFF';
const CORE_EDGE_LIGHT = '#BFD0FF';
const CORE_EDGE_IMMERSIVE = '#7FA6FF';

export interface GlowOrbProps {
  size?: number;
  mode?: 'static' | 'idle' | 'breathe';
  progress?: SharedValue<number>;
  tone?: 'accent' | 'immersive';
  children?: React.ReactNode;
}

export function GlowOrb({ size = 160, mode = 'static', progress, tone = 'accent', children }: GlowOrbProps) {
  const { colors, reduceMotion } = useTheme();
  const accent = tone === 'immersive' ? (colors.accent as string) : (colors.accent as string);
  const edge = tone === 'immersive' ? CORE_EDGE_IMMERSIVE : CORE_EDGE_LIGHT;

  const animatedStyle = useAnimatedStyle(() => {
    if (mode !== 'breathe' || !progress) {
      return { transform: [{ scale: mode === 'idle' && !reduceMotion ? 1 : 1 }] };
    }
    const s = 0.82 + 0.18 * progress.value;
    return { transform: [{ scale: s }] };
  }, [mode, progress, reduceMotion]);

  return (
    <Animated.View
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, animatedStyle]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} style={{ position: 'absolute', overflow: 'visible' }}>
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={accent} stopOpacity={0.35} />
            <Stop offset="1" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="core" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={CORE_CENTER_LIGHT} stopOpacity={0.95} />
            <Stop offset="0.7" stopColor={edge} stopOpacity={0.9} />
            <Stop offset="1" stopColor={accent} stopOpacity={0.9} />
          </RadialGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={size * 0.8} fill="url(#halo)" />
        <Circle cx={size / 2} cy={size / 2} r={size * 0.45} fill="url(#core)" stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} />
      </Svg>
      {children ? <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>{children}</View> : null}
    </Animated.View>
  );
}