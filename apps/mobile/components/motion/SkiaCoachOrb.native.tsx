import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { BlurMask, Canvas, Circle, Group, RoundedRect } from '@shopify/react-native-skia';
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
import { springSoft } from '../../lib/motion';
import { isSkiaSupported } from './skiaSupport';

export interface SkiaCoachOrbProps {
  size?: number;
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
}

const BARS = 9;

/** Skia glow rings + waveform over the lotus core. State sets amplitude
 *  and tempo; phase runs on UI thread. Reduce Motion: static rings. */
export function SkiaCoachOrb(props: SkiaCoachOrbProps) {
  // Probe first: on Skia mismatch (Expo Go) render nothing here —
  // BreathingOrb shows its Reanimated waveform instead (it checks
  // the same probe), so the orb never loses its voice bars.
  if (!isSkiaSupported()) return null;
  return <SkiaCoachOrbCanvas {...props} />;
}

function SkiaCoachOrbCanvas({ size = 132, state }: SkiaCoachOrbProps) {
  const { reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const phase = useSharedValue(0);
  const amplitudeValue = useSharedValue(5);
  const groupOpacity = useSharedValue(0.95);

  useEffect(() => {
    if (reduceMotion || !animActive) { cancelAnimation(phase); return; }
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
  }, [animActive, phase, reduceMotion, state]);

  useEffect(() => {
    const target = state === 'speaking' ? 16 : state === 'listening' ? 8 : state === 'thinking' ? 3 : 5;
    amplitudeValue.value = reduceMotion ? target : withSpring(target, springSoft);
    groupOpacity.value = reduceMotion
      ? (state === 'thinking' ? 0.45 : 0.95)
      : withSpring(state === 'thinking' ? 0.45 : 0.95, springSoft);
    return () => {
      cancelAnimation(amplitudeValue);
      cancelAnimation(groupOpacity);
    };
  }, [amplitudeValue, groupOpacity, reduceMotion, state]);

  const c = size / 2;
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
      <Group opacity={groupOpacity}>
        {Array.from({ length: BARS }, (_, i) => (
          <WaveBar key={i} index={i} c={c} phase={phase} amplitude={amplitudeValue} calm={reduceMotion} />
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
  amplitude: { value: number };
  calm: boolean;
}) {
  const height = useDerivedValue(() => {
    if (calm) return 6;
    const envelope = 1 - Math.abs(index - (BARS - 1) / 2) / BARS;
    return 4 + Math.abs(Math.sin(phase.value + index * 0.7)) * amplitude.value * envelope;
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
