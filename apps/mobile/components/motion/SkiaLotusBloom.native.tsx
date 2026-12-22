import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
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
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';
import { LotusBloom } from './LotusBloom';
import { isSkiaSupported } from './skiaSupport';

export interface SkiaLotusBloomProps {
  size?: number;
}

const PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2;
  const radius = 0.34 + ((i * 37) % 10) / 10 * 0.14;
  return { angle, radius, r: 1 + (i % 3) * 0.7, phase: (i % 7) / 7 };
});

function petalPath(cx: number, cy: number, length: number, width: number, angleDeg: number) {
  const a = (angleDeg * Math.PI) / 180;
  const tipX = cx + Math.sin(a) * length;
  const tipY = cy - Math.cos(a) * length;
  const px = Math.cos(a) * width;
  const py = Math.sin(a) * width;
  const p = Skia.Path.Make();
  p.moveTo(cx, cy);
  p.cubicTo(cx + px, cy + py - length * 0.35, tipX + px * 0.4, tipY + length * 0.28, tipX, tipY);
  p.cubicTo(tipX - px * 0.4, tipY + length * 0.28, cx - px, cy - py - length * 0.35, cx, cy);
  p.close();
  return p;
}

/** GPU lotus bloom: orbital rings, particles, gradient petals.
 *  Bloom on canonical gentle spring; idle drift on UI thread. */
export function SkiaLotusBloom({ size = 280 }: SkiaLotusBloomProps) {
  // Probe before any Path building: Expo Go's older native Skia
  // crashed here (p.moveTo undefined). Fallback is the SVG lotus,
  // silent — splash already has hero, mark and rings.
  if (!isSkiaSupported()) {
    return (
      <View
        pointerEvents="none"
        style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      >
        <LotusBloom size={size * 0.72} feedback={false} />
      </View>
    );
  }
  return <SkiaLotusBloomCanvas size={size} />;
}

function SkiaLotusBloomCanvas({ size = 280 }: SkiaLotusBloomProps) {
  const { motion, reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const bloom = useSharedValue(reduceMotion ? 1 : 0);
  const drift = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || !animActive) {
      cancelAnimation(drift);
      bloom.value = 1;
      return;
    }
    bloom.value = withSpring(1, motion.spring.gentle);
    drift.value = withRepeat(withTiming(1, { duration: 6000, easing: Easing.linear }), -1, false);
    return () => {
      cancelAnimation(bloom);
      cancelAnimation(drift);
    };
  }, [animActive, bloom, drift, motion.spring.gentle, reduceMotion]);

  const c = size / 2;
  const petals = useMemo(
    () =>
      [-52, -34, -17, 0, 17, 34, 52].map((angle, i) => ({
        angle,
        path: petalPath(c, c + size * 0.1, size * (i === 3 ? 0.3 : 0.24), size * 0.075, angle),
      })),
    [c, size],
  );

  const groupTransform = useDerivedValue(() => [
    { translateX: c },
    { translateY: c },
    { scale: 0.72 + bloom.value * 0.28 },
    { translateX: -c },
    { translateY: -c },
  ]);
  const groupOpacity = useDerivedValue(() => bloom.value);
  const ringOpacity = useDerivedValue(() => 0.16 + bloom.value * 0.3);
  const particleOpacity = useDerivedValue(() => bloom.value * 0.85);

  return (
    <Canvas style={[StyleSheet.absoluteFill, { width: size, height: size }]} pointerEvents="none">
      <Group transform={groupTransform} opacity={groupOpacity}>
        {[0.46, 0.39, 0.32].map((f, i) => (
          <Circle
            key={f}
            cx={c}
            cy={c}
            r={size * f}
            style="stroke"
            strokeWidth={i === 0 ? 1 : 1.4}
            color={i === 1 ? '#7FB2FF' : '#BFD0FF'}
            opacity={ringOpacity}
          />
        ))}
        <Circle cx={c} cy={c} r={size * 0.3} color="#305DC7" opacity={0.22}>
          <BlurMask blur={28} style="normal" />
        </Circle>
        {petals.map(({ angle, path }) => (
          <Path key={angle} path={path} opacity={0.92}>
            <LinearGradient
              start={vec(c, c + size * 0.12)}
              end={vec(c, c - size * 0.22)}
              colors={['#1D4ED8', '#3D6BE0', '#9FD8FF']}
            />
            <BlurMask blur={1.2} style="solid" />
          </Path>
        ))}
        <Circle cx={c} cy={c + size * 0.08} r={size * 0.035} color="#FFE9A8" opacity={0.95}>
          <BlurMask blur={6} style="normal" />
        </Circle>
        {PARTICLES.map((p, i) => (
          <Circle
            key={i}
            cx={c + Math.cos(p.angle) * size * p.radius}
            cy={c + Math.sin(p.angle) * size * p.radius}
            r={p.r}
            color={i % 4 === 0 ? '#FFE9A8' : '#BFD0FF'}
            opacity={particleOpacity}
          />
        ))}
      </Group>
    </Canvas>
  );
}
