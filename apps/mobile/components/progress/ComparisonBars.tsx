import { View } from 'react-native';
import { Text } from '@isangha/ui';
import type { KarmaDimension } from '@isangha/design-tokens';
import { karmaDimensionLabels } from '@isangha/design-tokens';
import { useTheme } from '../../lib/theme';
import { formatScore } from '../../lib/format';

export interface ComparisonBarsProps {
  dimension: KarmaDimension;
  self: number | null;
  peers: number | null;
}

function KarmaBar({ value, color }: { value: number; color: string }) {
  const { colors, radius } = useTheme();
  return (
    <View
      style={{
        height: 6,
        borderRadius: radius.xs,
        backgroundColor: colors.controlTrack as string,
        overflow: 'hidden',
      }}
    >
      <View style={{ height: 6, width: `${Math.min(100, (value / 5) * 100)}%`, backgroundColor: color }} />
    </View>
  );
}

export function ComparisonBars({ dimension, self, peers }: ComparisonBarsProps) {
  const { colors } = useTheme();
  const selfVal = self ?? 0;
  const peerVal = peers ?? 0;

  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <Text variant="bodyStrong">{karmaDimensionLabels[dimension]}</Text>
        <Text variant="footnote" tone="secondary" style={{ fontVariant: ['tabular-nums'] }}>
          You {formatScore(self)} · Peers {formatScore(peers)}
        </Text>
      </View>
      <KarmaBar value={selfVal} color={colors.karmaSelf as string} />
      <KarmaBar value={peerVal} color={colors.karmaPeers as string} />
    </View>
  );
}