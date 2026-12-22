import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, GlassCard, PrimaryButton, SecondaryButton, Text, useTheme } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { CinematicHero } from '../components/product/Cinematic';
import { cinematic } from '../lib/cinematic';
import { loadLocalList, saveLocal } from '../lib/localStore';
import { ALLOCATION, TRUST_COPY, TRUST_DEMO, UPKEEP, type DonationRecord } from '../lib/trust';
import { useToast } from '../components/shell/Toast';

function Bar({ pct }: { pct: number }) {
  const { colors } = useTheme();
  return (
    <View accessibilityLabel={`${pct} percent`} style={{ height: 8, borderRadius: 4, backgroundColor: colors.controlTrack as string, overflow: 'hidden' }}>
      <View style={{ width: `${pct}%`, height: '100%', borderRadius: 4, backgroundColor: colors.gold as string }} />
    </View>
  );
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <GlassCard><View style={{ gap: 10 }}>
      <Text variant="headline" accessibilityRole="header">{title}</Text>{children}
    </View></GlassCard>
  );
}

export default function TrustScreen() {
  const router = useRouter();
  const toast = useToast();
  const [records, setRecords] = useState<DonationRecord[]>([]);
  useEffect(() => { void loadLocalList<DonationRecord>('donations', []).then(setRecords); }, []);
  const cancel = async (id: string) => {
    const next = records.map((r) => (r.id === id ? { ...r, status: 'cancelled' as const } : r));
    setRecords(next);
    await saveLocal('donations', next);
    toast.show({ title: 'Done — cancelled with thanks. Your access is unchanged, always', tone: 'success' });
  };
  return (
    <Screen entrance title="Trust Centre" header="large" back
      hero={<CinematicHero image={cinematic.communityGolden} eyebrow="Pure not-for-profit" title="Trust, in the open" subtitle={TRUST_COPY.freeComplete} height={224} />}>
      <Section title="Keeping the doors open">
        {TRUST_DEMO ? <Chip label="Preview example — real figures will be published before donations open" variant="tag" selected /> : null}
        <Text variant="body" tone="secondary">{UPKEEP.label}: {UPKEEP.fundedPct}% funded · {UPKEEP.reserveMonths} months reserve</Text>
        <Bar pct={UPKEEP.fundedPct} />
        {UPKEEP.costs.map((c) => (
          <View key={c.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="body">{c.label}</Text><Text variant="footnote" tone="secondary">{c.pct}%</Text>
            </View><Bar pct={c.pct} />
          </View>
        ))}
      </Section>
      <Section title="Where support goes">
        {ALLOCATION.map((a) => (
          <View key={a.id} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="body">{a.label}</Text><Text variant="footnote" tone="secondary">{a.pct}%</Text>
            </View><Bar pct={a.pct} />
          </View>
        ))}
      </Section>
      <Section title="Who looks after this">
        <Text variant="body" tone="secondary">{TRUST_COPY.governance}</Text>
        <Text variant="body" tone="secondary">{TRUST_COPY.safety}</Text>
      </Section>
      <Section title="Your pledges & receipts">
        {records.length === 0 ? (
          <Text variant="body" tone="secondary">Nothing here yet — and that's completely okay. Joining free is complete; if you ever choose to give, your receipts will rest here.</Text>
        ) : records.map((r) => (
          <View key={r.id} style={{ gap: 6 }}>
            <Text variant="bodyStrong">
              {r.amountCents === 0 ? 'Joined free — complete' : `$${(r.amountCents / 100).toFixed(2)}`} · {r.cadence === 'monthly' ? 'monthly' : 'one-time'} · {r.status === 'pledged' ? 'pledge recorded, no payment taken yet' : 'cancelled, with thanks'}
            </Text>
            <Text variant="footnote" tone="secondary">{r.context} · {new Date(r.createdAt).toLocaleDateString()} · Receipt {r.id.slice(0, 8)}</Text>
            {r.status === 'pledged' && r.cadence === 'monthly' ? (
              <SecondaryButton title="Cancel monthly pledge — no hard feelings" onPress={() => void cancel(r.id)} />
            ) : null}
          </View>
        ))}
        <Text variant="footnote" tone="tertiary">{TRUST_COPY.cancel} {TRUST_COPY.refund}</Text>
      </Section>
      <Section title="Your privacy, held with care">
        <Text variant="body" tone="secondary">{TRUST_COPY.anonymity}</Text>
        <Text variant="body" tone="secondary">AI training use is opt-in only, and entirely separate from giving. Gratitude for practitioners comes after a circle, only if you wish — hosts see totals, never names or amounts.</Text>
      </Section>
      <PrimaryButton title="Give if it feels right (optional)" onPress={() => router.push('/donate')} />
    </Screen>
  );
}
