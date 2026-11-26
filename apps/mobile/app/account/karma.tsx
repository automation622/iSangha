import { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { karmaDimensionLabels } from '../../lib/AppContext';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import type { KarmaDimension } from '@isangha/design-tokens';
import { compareSelfVsOthers } from '@isangha/shared';
import { BrandGradient } from '../../components/brand/BrandGradient';

export default function KarmaInsights() {
  const router = useRouter();
  const { ratings } = useApp();
  const [period, setPeriod] = useState<'7d' | '30d' | '1y'>('7d');
  const stats = compareSelfVsOthers(ratings, 'u1', period);
  const { colors, fontSize, spacing } = useTheme();

  return (
    <Screen title="Karma insights" subtitle="Self vs others" showSos={false}>
      <BrandGradient variant="navy" style={{ borderRadius: 20, padding: spacing.md, marginBottom: spacing.sm }}>
        <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading3, color: '#fff' }}>
          Peer reflection
        </Text>
        <Text style={{ fontFamily: 'Barlow_400Regular', color: 'rgba(255,255,255,0.85)', marginTop: 4 }}>
          Compare how you see yourself with how the sangha sees you.
        </Text>
      </BrandGradient>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        {(['7d', '30d', '1y'] as const).map((p) => (
          <Chip key={p} label={p} selected={period === p} onPress={() => setPeriod(p)} />
        ))}
      </View>
      {(Object.keys(stats.delta) as KarmaDimension[]).map((d) => (
        <View
          key={d}
          style={{
            backgroundColor: colors.surface,
            padding: spacing.md,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ fontFamily: 'Barlow_600SemiBold', color: colors.textPrimary }}>
            {karmaDimensionLabels[d]}
          </Text>
          <Text
            style={{
              fontFamily: 'Barlow_500Medium',
              color: (stats.delta[d] ?? 0) >= 0 ? colors.karmaPositive : colors.karmaNegative,
            }}
          >
            {stats.delta[d] !== undefined ? `${stats.delta[d]! >= 0 ? '+' : ''}${stats.delta[d]}` : '—'}
          </Text>
        </View>
      ))}
      <PrimaryButton title="Open feedback" onPress={() => router.push('/karma/feedback')} />
      <PrimaryButton title="Karma ledger" onPress={() => router.push('/account/ledger')} />
    </Screen>
  );
}