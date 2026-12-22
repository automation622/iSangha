import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Avatar, Badge, GlassCard, GhostButton, PrimaryButton, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicEmpty } from '../../components/product/Cinematic';
import { useToast } from '../../components/shell/Toast';
import { loadLocal, saveLocal } from '../../lib/localStore';
import { seedPractitioners } from '../../lib/practitioners';

type Decisions = Record<string, 'approved' | 'rejected'>;
const APPLICANTS = [
  ...seedPractitioners.filter((p) => !p.verified).map((p) => ({ id: p.id, name: p.name, modality: p.modality, detail: `${p.languages.join(', ')} · ${p.locationLabel} · ${p.yearsLabel}` })),
  { id: 'app-2', name: 'Sana Sheikh', modality: 'Sound healing', detail: 'Hindi, Urdu · Lucknow · 4 years · first teaching video attached' },
];

export default function PractitionerApprovals() {
  const toast = useToast();
  const [decisions, setDecisions] = useState<Decisions>({});
  useEffect(() => { loadLocal<Decisions>('admin-practitioner-decisions', {}).then(setDecisions); }, []);
  const decide = (id: string, value: 'approved' | 'rejected') => {
    const next = { ...decisions, [id]: value };
    setDecisions(next); saveLocal('admin-practitioner-decisions', next);
    toast.show({ title: value === 'approved' ? 'Practitioner approved' : 'Application declined kindly', tone: 'success' });
  };
  const pending = APPLICANTS.filter((a) => !decisions[a.id]);
  return (
    <Screen entrance title="Practitioner approvals" back>
      <Text variant="body" tone="secondary">{pending.length} waiting · donation-based only, guidance not diagnosis, AI-monitored rooms.</Text>
      {pending.length === 0 ? <CinematicEmpty title="All reviewed" body="No practitioner applications are waiting." /> : null}
      {APPLICANTS.map((a) => (
        <GlassCard key={a.id}>
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar name={a.name} size="md" />
              <View style={{ flex: 1 }}>
                <Text variant="title3">{a.name}</Text>
                <Text variant="footnote" tone="secondary">{a.modality}</Text>
              </View>
              <Badge label={decisions[a.id] ?? 'pending'} size="sm" tone={decisions[a.id] === 'approved' ? 'success' : 'warning'} />
            </View>
            <Text variant="body" tone="secondary">{a.detail}</Text>
            {!decisions[a.id] ? (
              <View style={{ gap: 8 }}>
                <PrimaryButton title="Approve and list" fullWidth onPress={() => decide(a.id, 'approved')} />
                <GhostButton title="Decline with feedback" onPress={() => decide(a.id, 'rejected')} />
              </View>
            ) : null}
          </View>
        </GlassCard>
      ))}
    </Screen>
  );
}
