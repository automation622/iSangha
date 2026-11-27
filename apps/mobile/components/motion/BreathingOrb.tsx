import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlowOrb, Text, useBreathCycle, type BreathPattern } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export interface BreathingOrbProps {
  size?: number;
  pattern: BreathPattern;
  running: boolean;
  paused: boolean;
  complete?: boolean;
}

const PHASE_LABEL: Record<string, string> = {
  inhale: 'Breathe in',
  hold: 'Hold',
  exhale: 'Breathe out',
};

export function BreathingOrb({ size = 240, pattern, running, paused, complete }: BreathingOrbProps) {
  const { immersive, reduceMotion } = useTheme();
  const active = running && !paused && !complete;
  const { progress, phase, secondsLeft } = useBreathCycle(pattern, active);
  const label = paused ? 'Paused' : complete ? '' : PHASE_LABEL[phase] ?? '';

  return (
    <View style={{ alignItems: 'center', gap: 12 }} accessibilityLabel="Breathing guide">
      <View style={{ position: 'relative' }}>
        <GlowOrb
          size={size}
          mode={active && !reduceMotion ? 'breathe' : 'static'}
          progress={progress}
          tone="immersive"
        />
        {complete ? (
          <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="checkmark" size={48} color={immersive.text as string} />
          </View>
        ) : null}
      </View>
      {label ? (
        <Text variant="title2" tone="immersive">
          {label}
        </Text>
      ) : null}
      {active && !reduceMotion ? (
        <Text variant="footnote" tone="immersiveSecondary">
          {secondsLeft}s
        </Text>
      ) : null}
      {active && reduceMotion ? (
        <Text variant="footnote" tone="immersiveSecondary">
          {secondsLeft}s
        </Text>
      ) : null}
    </View>
  );
}