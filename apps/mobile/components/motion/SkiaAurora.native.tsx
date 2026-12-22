import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';
import { AuroraFallback } from './AuroraFallback';
import { isSkiaSupported } from './skiaSupport';

export type AuroraVariant = 'splash' | 'coach' | 'home';

export interface SkiaAuroraProps {
  /** Visual recipe: splash is widest/brightest, coach centred, home subtle. */
  variant?: AuroraVariant;
  /** 0..1 multiplier over the variant's base opacity. Default 1. */
  intensity?: number;
  style?: ViewStyle;
}

const RECIPES: Record<
  AuroraVariant,
  { baseOpacity: number; ribbons: string[][]; periodMs: number }
> = {
  splash: {
    baseOpacity: 0.85,
    periodMs: 14000,
    ribbons: [
      ['rgba(61,107,224,0)', 'rgba(61,107,224,0.55)', 'rgba(159,216,255,0.75)', 'rgba(61,107,224,0)'],
      ['rgba(18,107,67,0)', 'rgba(45,212,191,0.38)', 'rgba(167,243,208,0.5)', 'rgba(18,107,67,0)'],
      ['rgba(201,162,39,0)', 'rgba(242,212,146,0.34)', 'rgba(255,233,168,0.42)', 'rgba(201,162,39,0)'],
    ],
  },
  coach: {
    baseOpacity: 0.7,
    periodMs: 11000,
    ribbons: [
      ['rgba(61,107,224,0)', 'rgba(127,178,255,0.5)', 'rgba(159,216,255,0.65)', 'rgba(61,107,224,0)'],
      ['rgba(45,212,191,0)', 'rgba(45,212,191,0.32)', 'rgba(167,243,208,0.42)', 'rgba(45,212,191,0)'],
      ['rgba(201,162,39,0)', 'rgba(242,212,146,0.26)', 'rgba(255,233,168,0.34)', 'rgba(201,162,39,0)'],
    ],
  },
  home: {
    baseOpacity: 0.5,
    periodMs: 16000,
    ribbons: [
      ['rgba(61,107,224,0)', 'rgba(61,107,224,0.4)', 'rgba(159,216,255,0.5)', 'rgba(61,107,224,0)'],
      ['rgba(45,212,191,0)', 'rgba(45,212,191,0.26)', 'rgba(167,243,208,0.34)', 'rgba(45,212,191,0)'],
      ['rgba(201,162,39,0)', 'rgba(242,212,146,0.22)', 'rgba(255,233,168,0.3)', 'rgba(201,162,39,0)'],
    ],
  },
};

const STARS = Array.from({ length: 36 }, (_, i) => ({
  x: ((i * 73) % 100) / 100,
  y: ((i * 41) % 62) / 100,
  r: 0.7 + (i % 3) * 0.55,
  gold: i % 5 === 0,
}));

/** One flowing ribbon band across the width, as a closed cubic path. */
function ribbonPath(w: number, h: number, baseY: number, amp: number, thickness: number) {
  const p = Skia.Path.Make();
  p.moveTo(-w * 0.15, baseY);
  p.cubicTo(w * 0.18, baseY - amp, w * 0.42, baseY + amp, w * 0.68, baseY - amp * 0.6);
  p.cubicTo(w * 0.86, baseY - amp * 1.15, w * 1.02, baseY - amp * 0.2, w * 1.15, baseY - amp * 0.8);
  p.lineTo(w * 1.15, baseY - amp * 0.8 + thickness);
  p.cubicTo(w * 1.02, baseY - amp * 0.2 + thickness, w * 0.86, baseY - amp * 1.15 + thickness, w * 0.68, baseY - amp * 0.6 + thickness);
  p.cubicTo(w * 0.42, baseY + amp + thickness, w * 0.18, baseY - amp + thickness, -w * 0.15, baseY + thickness);
  p.close();
  void h;
  return p;
}

function Ribbon({
  index,
  w,
  h,
  colors,
  phase,
  calm,
}: {
  index: number;
  w: number;
  h: number;
  colors: string[];
  phase: SharedValue<number>;
  calm: boolean;
}) {
  const path = useMemo(
    () => ribbonPath(w, h, h * (0.2 + index * 0.17), h * (0.16 - index * 0.02), h * (0.34 - index * 0.05)),
    [w, h, index],
  );
  const transform = useDerivedValue(() => {
    if (calm) return [{ translateX: 0 }, { translateY: 0 }];
    const t = phase.value * Math.PI * 2;
    return [
      { translateX: Math.sin(t + index * 2.1) * w * 0.045 },
      { translateY: Math.cos(t * 0.8 + index * 1.7) * h * 0.05 },
    ];
  });
  const opacity = useDerivedValue(() =>
    calm ? 0.8 : 0.72 + Math.sin(phase.value * Math.PI * 2 + index * 2.4) * 0.28,
  );
  return (
    <Group transform={transform} opacity={opacity}>
      <Path path={path}>
        <LinearGradient start={vec(0, 0)} end={vec(w, h * 0.4)} colors={colors} />
        <BlurMask blur={26 - index * 4} style="normal" />
      </Path>
    </Group>
  );
}

/**
 * Signature aurora: three blurred gradient ribbons (royal blue, teal,
 * gold) drifting on the UI thread over a faint star field. Absolute-fill
 * overlay — drop it over any hero imagery, under the copy. Reduce Motion
 * renders one calm static frame. Native Skia; web uses SkiaAurora.tsx.
 */
export function SkiaAurora(props: SkiaAuroraProps) {
  // Expo Go's bundled native Skia can mismatch the JS package and
  // crash on Path building; probe once and fall back to gradient
  // bands instead. Dev builds with matching Skia keep the GPU path.
  if (!isSkiaSupported()) return <AuroraFallback {...props} />;
  return <SkiaAuroraCanvas {...props} />;
}

function SkiaAuroraCanvas({ variant = 'home', intensity = 1, style }: SkiaAuroraProps) {
  const { reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const recipe = RECIPES[variant];
  const [size, setSize] = useState({ w: 390, h: 256 });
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

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0 && (width !== size.w || height !== size.h)) {
      setSize({ w: width, h: height });
    }
  };

  const starOpacity = useDerivedValue(() =>
    reduceMotion ? 0.5 : 0.38 + Math.sin(phase.value * Math.PI * 4) * 0.22,
  );

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={onLayout}
      style={[StyleSheet.absoluteFill, { opacity: recipe.baseOpacity * intensity }, style]}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        {recipe.ribbons.map((colors, i) => (
          <Ribbon key={i} index={i} w={size.w} h={size.h} colors={colors} phase={phase} calm={reduceMotion} />
        ))}
        <Group opacity={starOpacity}>
          {STARS.map((s, i) => (
            <Circle
              key={i}
              cx={s.x * size.w}
              cy={s.y * size.h}
              r={s.r}
              color={s.gold ? '#FFE9A8' : '#DCE8FF'}
            />
          ))}
        </Group>
      </Canvas>
    </View>
  );
}
