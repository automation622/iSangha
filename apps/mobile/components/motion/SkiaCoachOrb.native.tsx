import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { BlurMask, Canvas, Circle, Group, RoundedRect } from '@shopify/react-native-skia';
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface SkiaCoachOrbProps {
  size?: number;
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

const BARS = 9;

/** Skia glow rings + waveform over the lotus core. State sets amplitude
 *  and tempo; phase runs on UI thread. Reduce Motion: static rings. */
export function SkiaCoachOrb({ size = 132, state }: SkiaCoachOrbProps) {
  const { reduceMotion } = useTheme();
  const phase = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    phase.value = 0;
    phase.value = withRepeat(
      withTiming(Math.PI * 2, {
        duration: state === 'speaking' ? 720 : state === 'listening' ? 1400 : 2600,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
    return () => cancelAnimation(phase);
  }, [phase, reduceMotion, state]);

  const c = size / 2;
  const amplitude = state === 'speaking' ? 16 : state === 'listening' ? 8 : state === 'thinking' ? 3 : 5;
  const ringOpacity = useDerivedValue(() =>
    reduceMotion ? 0.35 : 0.3 + Math.sin(phase.value) * 0.14,
  );
  const glowOpacity = useDerivedValue(() =>
    reduceMotion ? 0.25 : 0.22 + Math.sin(phase.value) * 0.1,
  );

  return (
    <Canvas style={[StyleSheet.absoluteFill, { width: size, height: size }]} pointerEvents="none">
      <Circle cx={c} cy={c} r={size * 0.4} color="#3D6BE0" opacity={glowOpacity}>
        <BlurMask blur={18} style="normal" />
      </Circle>
      {[0.49, 0.44].map((f) => (
        <Circle
          key={f}
          cx={c}
          cy={c}
          r={size * f}
          style="stroke"
          strokeWidth={1.3}
          color="#7FB2FF"
          opacity={ringOpacity}
        />
      ))}
      <Group opacity={state === 'thinking' ? 0.45 : 0.95}>
        {Array.from({ length: BARS }, (_, i) => (
          <WaveBar key={i} index={i} c={c} phase={phase} amplitude={amplitude} calm={reduceMotion} />
        ))}
      </Group>
    </Canvas>
  );
}

function WaveBar({
  index,
  c,
  phase,
  amplitude,
  calm,
}: {
  index: number;
  c: number;
  phase: { value: number };
  amplitude: number;
  calm: boolean;
}) {
  const height = useDerivedValue(() => {
    if (calm) return 6;
    const envelope = 1 - Math.abs(index - (BARS - 1) / 2) / BARS;
    return 4 + Math.abs(Math.sin(phase.value + index * 0.7)) * amplitude * envelope;
  });
  const y = useDerivedValue(() => c - height.value / 2);
  return (
    <RoundedRect
      x={c + (index - (BARS - 1) / 2) * 7 - 1.5}
      y={y}
      width={3}
      height={height}
      r={1.5}
      color="#FFFFFF"
    />
  );
}
