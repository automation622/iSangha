import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Badge, GlassCard, GhostButton, PrimaryButton, SecondaryButton, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicEmpty } from '../../components/product/Cinematic';
import { useToast } from '../../components/shell/Toast';
import { loadLocalList, saveLocal } from '../../lib/localStore';

type Report = { id: string; kind: string; title: string; detail: string; reporter: string; status: 'open' | 'warned' | 'removed' | 'dismissed' };
const SEED: Report[] = [
  { id: 'm1', kind: 'Room voice', title: 'Harsh language in Anxiety Circle', detail: 'AI transcript flagged repeated interruptions and a personal remark.', reporter: 'AI monitor', status: 'open' },
  { id: 'm2', kind: 'Feed post', title: 'Medical claim in a reflection', detail: 'Post promises a cure. Needs gentle correction or removal.', reporter: 'Kavita Deshmukh', status: 'open' },
  { id: 'm3', kind: '1-on-1 request', title: 'Repeated opening requests', detail: 'Peer declined twice. Consent gate must stay closed.', reporter: 'Mei-Lin Tan', status: 'open' },
];

export default function Moderation() {
  const toast = useToast();
  const [reports, setReports] = useState<Report[]>(SEED);
  useEffect(() => { loadLocalList('admin-moderation', SEED).then(setReports); }, []);
  const act = (id: string, status: Report['status']) => {
    const next = reports.map((r) => (r.id === id ? { ...r, status } : r));
    setReports(next); saveLocal('admin-moderation', next);
    toast.show({ title: status === 'dismissed' ? 'Report dismissed' : status === 'warned' ? 'Warning card sent' : 'Content removed', tone: 'success' });
  };
  const open = reports.filter((r) => r.status === 'open');
  return (
    <Screen entrance title="Moderation" back>
      <Text variant="body" tone="secondary">{open.length} open · warning 1 gentle, warning 2 mute, warning 3 removal.</Text>
      {open.length === 0 ? <CinematicEmpty title="Queue clear" body="No open reports. The sangha is calm." /> : null}
      {reports.map((r) => (
        <GlassCard key={r.id}>
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Badge label={r.kind} size="sm" tone="accent" />
              <Badge label={r.status} size="sm" tone={r.status === 'open' ? 'warning' : 'success'} />
            </View>
            <Text variant="title3">{r.title}</Text>
            <Text variant="body" tone="secondary">{r.detail}</Text>
            <Text variant="footnote" tone="tertiary">Reported by {r.reporter}</Text>
            {r.status === 'open' ? (
              <View style={{ gap: 8 }}>
                <PrimaryButton title="Send warning card" fullWidth onPress={() => act(r.id, 'warned')} />
                <SecondaryButton title="Remove content" fullWidth onPress={() => act(r.id, 'removed')} />
                <GhostButton title="Dismiss report" onPress={() => act(r.id, 'dismissed')} />
              </View>
            ) : null}
          </View>
        </GlassCard>
      ))}
    </Screen>
  );
}
