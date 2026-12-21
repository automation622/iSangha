import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { GlassCard, SectionHeader, SegmentedControl, Text } from '@isangha/ui';
import { karmaDimensions } from '@isangha/design-tokens';
import { Screen } from '../../components/Screen';
import { CinematicHero } from '../../components/product/Cinematic';
import { cinematic } from '../../lib/cinematic';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { ComparisonBars } from '../../components/progress/ComparisonBars';
import { formatScore } from '../../lib/format';
import { useRouter } from 'expo-router';

const PERIOD_OPTIONS = [
  { value: '7d', label: 'Week' },
  { value: '30d', label: 'Month' },
  { value: '1y', label: 'Year' },
];

function insightSentence(stats: {
  byDimension: Record<(typeof karmaDimensions)[number], { self: number | null; peers: number | null }>;
}): string {
  let peersHigher = 0;
  let selfHigher = 0;
  for (const d of karmaDimensions) {
    const row = stats.byDimension[d];
    if (row.self == null || row.peers == null) continue;
    if (row.peers - row.self > 0.2) peersHigher += 1;
    if (row.self - row.peers > 0.2) selfHigher += 1;
  }
  if (peersHigher >= 3) {
    return `Others see more in you than you do, in ${peersHigher} of 5 areas.`;
  }
  if (selfHigher >= 3) {
    return 'You see strengths others haven\'t noticed yet.';
  }
  return 'You and your circle see you in much the same way.';
}

export default function KarmaInsights() {
  const router = useRouter();
  const { peerComparison, ratings } = useApp();
  const [period, setPeriod] = useState<'7d' | '30d' | '1y'>('7d');
  const { colors, radius } = useTheme();
  const stats = peerComparison(period);
  const insight = useMemo(() => insightSentence(stats), [stats]);
  const hasData = ratings.length > 0;

  if (!hasData) {
    return (
      <Screen title="Karma insights" hero={<CinematicHero image={cinematic.journalTea} eyebrow="Private to you · no clout" title="Karma insights" subtitle="How you see yourself, and how others see you" height={224} />}>
        <EmptyState
          illustration="insights"
          title="Insights appear after your first room"
          body="Reflect after a room, then come back to see patterns."
          actionLabel="Find a room"
          onAction={() => router.push('/rooms')}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Karma insights" hero={<CinematicHero image={cinematic.journalTea} eyebrow="Private to you · no clout" title="Karma insights" subtitle="How you see yourself, and how others see you" height={224} />}>
      <SegmentedControl
        options={PERIOD_OPTIONS}
        value={period}
        onChange={(v) => setPeriod(v as '7d' | '30d' | '1y')}
        accessibilityLabel="Time period"
      />
      <GlassCard tint="accent">
        <View style={{ flexDirection: 'row', gap: 16, marginBottom: 12 }}>
          <View style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <Text variant="numeralL">{formatScore(stats.peers)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: radius.xs, backgroundColor: colors.karmaPeers as string }} />
              <Text variant="footnote" tone="secondary">
                Peers rate you
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <Text variant="numeralL">{formatScore(stats.self)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: radius.xs, backgroundColor: colors.karmaSelf as string }} />
              <Text variant="footnote" tone="secondary">
                You rate yourself
              </Text>
            </View>
          </View>
        </View>
        <Text variant="callout" tone="secondary">
          {insight}
        </Text>
      </GlassCard>
      <SectionHeader title="By dimension" />
      <GlassCard>
        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: radius.xs, backgroundColor: colors.karmaSelf as string }} />
            <Text variant="footnote" tone="secondary">
              You
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: radius.xs, backgroundColor: colors.karmaPeers as string }} />
            <Text variant="footnote" tone="secondary">
              Peers
            </Text>
          </View>
        </View>
        <View style={{ gap: 16 }}>
          {karmaDimensions.map((d) => (
            <ComparisonBars
              key={d}
              dimension={d}
              self={stats.byDimension[d].self}
              peers={stats.byDimension[d].peers}
            />
          ))}
        </View>
      </GlassCard>
      {stats.given != null ? (
        <Text variant="footnote" tone="tertiary">
          You rated others {formatScore(stats.given)} on average
        </Text>
      ) : null}
    </Screen>
  );
}