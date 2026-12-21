import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { BlurMask, Canvas, Path, Skia, SweepGradient, vec } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

export interface SkiaProgressRingProps {
  size?: number;
  progress: SharedValue<number>;
}

/** Gradient arc with glow, progress 0..1 from session clock shared value. */
export function SkiaProgressRing({ size = 168, progress }: SkiaProgressRingProps) {
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = size / 2;
  const path = useMemo(() => {
    const p = Skia.Path.Make();
    p.addCircle(c, c, r);
    return p;
  }, [c, r]);
  const end = useDerivedValue(() => Math.min(1, Math.max(0, progress.value)));

  return (
    <Canvas
      style={[StyleSheet.absoluteFill, { width: size, height: size, transform: [{ rotate: '-90deg' }] }]}
      pointerEvents="none"
    >
      <Path
        path={path}
        style="stroke"
        strokeWidth={stroke + 4}
        strokeCap="round"
        start={0}
        end={end}
        color="#3D6BE0"
        opacity={0.35}
      >
        <BlurMask blur={8} style="normal" />
      </Path>
      <Path path={path} style="stroke" strokeWidth={stroke} strokeCap="round" start={0} end={end}>
        <SweepGradient c={vec(c, c)} colors={['#305DC7', '#3D6BE0', '#126B43', '#305DC7']} />
      </Path>
    </Canvas>
  );
}
