import { View } from 'react-native';
import { ProgressBar, Text } from '@isangha/ui';
import { formatElapsed } from '../../lib/format';
import { useTheme } from '../../lib/theme';

export interface SessionTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
}

export function SessionTimer({ totalSeconds, remainingSeconds }: SessionTimerProps) {
  const { immersive, colors, radius } = useTheme();
  const elapsed = Math.max(0, totalSeconds - remainingSeconds);
  const value = totalSeconds > 0 ? elapsed / totalSeconds : 0;

  return (
    <View style={{ alignItems: 'center', gap: 12, width: '100%', paddingHorizontal: 40 }}>
      <Text
        variant="numeralXL"
        style={{ color: immersive.text as string, fontVariant: ['tabular-nums'] }}
      >
        {formatElapsed(remainingSeconds)}
      </Text>
      <View style={{ width: '100%' }}>
        <View
          style={{
            height: 6,
            borderRadius: radius.xs,
            backgroundColor: colors.controlTrack as string,
            overflow: 'hidden',
          }}
          accessibilityRole="progressbar"
          accessibilityLabel="Session timer progress"
        >
          <View
            style={{
              height: 6,
              width: `${Math.min(100, value * 100)}%`,
              backgroundColor: immersive.accent as string,
            }}
          />
        </View>
      </View>
    </View>
  );
}