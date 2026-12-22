import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';

export type AuroraVariant = 'splash' | 'coach' | 'home';

export interface SkiaAuroraProps {
  variant?: AuroraVariant;
  intensity?: number;
  style?: ViewStyle;
}

const RECIPES: Record<AuroraVariant, { baseOpacity: number; periodMs: number }> = {
  splash: { baseOpacity: 0.85, periodMs: 14000 },
  coach: { baseOpacity: 0.7, periodMs: 11000 },
  home: { baseOpacity: 0.5, periodMs: 16000 },
};

const RIBBONS: { colors: [string, string, string]; top: string; height: string; rotate: string }[] = [
  {
    colors: ['rgba(61,107,224,0)', 'rgba(127,178,255,0.55)', 'rgba(61,107,224,0)'],
    top: '-12%',
    height: '52%',
    rotate: '-8deg',
  },
  {
    colors: ['rgba(45,212,191,0)', 'rgba(45,212,191,0.36)', 'rgba(45,212,191,0)'],
    top: '6%',
    height: '46%',
    rotate: '-13deg',
  },
  {
    colors: ['rgba(201,162,39,0)', 'rgba(242,212,146,0.32)', 'rgba(201,162,39,0)'],
    top: '24%',
    height: '40%',
    rotate: '-5deg',
  },
];

/**
 * Non-Skia aurora fallback: the same three royal-blue / teal / gold
 * ribbons as rotated gradient bands drifting on the UI thread,
 * softened by low opacity over the hero imagery. Reduce Motion
 * renders one static frame. Used on web (Skia needs CanvasKit wasm)
 * and on native whenever the Skia probe fails (e.g. Expo Go's older
 * bundled native Skia) — see skiaSupport.native.ts.
 */
export function AuroraFallback({ variant = 'home', intensity = 1, style }: SkiaAuroraProps) {
  const { reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const recipe = RECIPES[variant];
  const phase = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || !animActive) { cancelAnimation(phase); return; }
    phase.value = 0;
    phase.value = withRepeat(
      withTiming(1, { duration: recipe.periodMs, easing: Easing.linear }),
      -1,
      false,
    );
    return () => cancelAnimation(phase);
  }, [animActive, phase, recipe.periodMs, reduceMotion]);

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        StyleSheet.absoluteFill,
        { overflow: 'hidden', opacity: recipe.baseOpacity * intensity },
        style,
      ]}
    >
      {RIBBONS.map((ribbon, i) => (
        <WebRibbon key={i} index={i} ribbon={ribbon} phase={phase} calm={reduceMotion} />
      ))}
    </View>
  );
}

function WebRibbon({
  index,
  ribbon,
  phase,
  calm,
}: {
  index: number;
  ribbon: (typeof RIBBONS)[number];
  phase: { value: number };
  calm: boolean;
}) {
  const anim = useAnimatedStyle(() => {
    if (calm) return { opacity: 0.8, transform: [{ rotate: ribbon.rotate }] };
    const t = phase.value * Math.PI * 2;
    return {
      opacity: 0.72 + Math.sin(t + index * 2.4) * 0.28,
      transform: [
        { translateX: Math.sin(t + index * 2.1) * 22 },
        { translateY: Math.cos(t * 0.8 + index * 1.7) * 12 },
        { rotate: ribbon.rotate },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: '-25%',
          right: '-25%',
          top: ribbon.top as never,
          height: ribbon.height as never,
          borderRadius: 999,
        },
        anim,
      ]}
    >
      <LinearGradient
        colors={ribbon.colors}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ flex: 1, borderRadius: 999 }}
      />
    </Animated.View>
  );
}
