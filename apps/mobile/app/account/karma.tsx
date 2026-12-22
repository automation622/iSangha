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
    return `Your circle sees more in you than you may see in yourself, in ${peersHigher} of 5 areas.`;
  }
  if (selfHigher >= 3) {
    return 'You notice strengths in yourself that your circle is still getting to know.';
  }
  return 'You and your circle see you in much the same way — a quiet kind of belonging.';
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
      <Screen title="Karma insights" hero={<CinematicHero image={cinematic.journalTea} eyebrow="Private to you · no clout" title="Karma insights" subtitle="How you see yourself, and how your circle sees you — held privately" height={224} />}>
        <EmptyState
          illustration="insights"
          title="Nothing here yet — that's okay"
          body="After your first circle and a short reflection, gentle patterns will appear here. Until then, you belong here just the same."
          actionLabel="Find my circle"
          onAction={() => router.push('/rooms')}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Karma insights" hero={<CinematicHero image={cinematic.journalTea} eyebrow="Private to you · no clout" title="Karma insights" subtitle="How you see yourself, and how your circle sees you — held privately" height={224} />}>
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
                How your circle experienced you
              </Text>
            </View>
          </View>
          <View style={{ flex: 1, alignItems: 'center', gap: 6 }}>
            <Text variant="numeralL">{formatScore(stats.self)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: radius.xs, backgroundColor: colors.karmaSelf as string }} />
              <Text variant="footnote" tone="secondary">
                How you experienced yourself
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
          The kindness you offered others, on average: {formatScore(stats.given)}
        </Text>
      ) : null}
    </Screen>
  );
}