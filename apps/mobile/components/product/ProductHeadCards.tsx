import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, ListRow, PressableScale, Switch, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { CRISIS_RESOURCES } from '../../lib/safety';
import { practitionerTrust } from '../../lib/practitionerTrust';
import type { Practitioner } from '../../lib/practitioners';
import {
  getJourneyConsent, setJourneyConsent, type JourneyConsent, type JourneySectionId,
} from '../../lib/journeyMemory';
import { subscribeOffline } from '../../lib/offline';

/** Calm offline banner: queued things are safe, nothing is lost. */
export function OfflineBanner() {
  const { colors } = useTheme();
  const [state, setState] = useState({ online: true, queued: 0 });
  useEffect(() => subscribeOffline((online, queued) => setState({ online, queued })), []);
  if (state.online && state.queued === 0) return null;
  return (
    <View accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 16, right: 16, bottom: 96, zIndex: 50 }}>
      <GlassCard padding={12} radius="lg">
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <Ionicons name="cloud-offline-outline" size={20} color={colors.textAccent as string} />
          <Text variant="footnote" style={{ flex: 1 }}>
            {state.online
              ? `Sending ${state.queued} saved ${state.queued === 1 ? 'thing' : 'things'}…`
              : `You are offline — everything still works. ${state.queued ? `${state.queued} saved, will send when you are back.` : 'Anything you write is kept safe here.'}`}
          </Text>
        </View>
      </GlassCard>
    </View>
  );
}

/** Crisis resources, always one tap away, never buried. */
export function SafetyResourcesCard() {
  return (
    <GlassCard padding={16} radius="xl">
      <View style={{ gap: 10 }}>
        <Text variant="title3">A person, right now</Text>
        <Text variant="footnote" tone="secondary">If things feel unbearable, please reach a human first. We will still be here after.</Text>
        {CRISIS_RESOURCES.map((r) => (
          <PressableScale key={r.label} accessibilityLabel={`Call ${r.label} ${r.value}`} onPress={() => void Linking.openURL(r.href)}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 }}>
              <Text variant="bodyStrong">{r.label}</Text>
              <Text variant="bodyStrong" tone="accent">{r.value}</Text>
            </View>
          </PressableScale>
        ))}
      </View>
    </GlassCard>
  );
}

/** Transparent practitioner trust checklist — no stars, no clout. */
export function PractitionerTrustCard({ practitioner }: { practitioner: Practitioner }) {
  const { colors } = useTheme();
  const { signals, checked, total } = practitionerTrust(practitioner);
  return (
    <GlassCard padding={16} radius="xl">
      <View style={{ gap: 10 }}>
        <Text variant="title3">Trust, in the open</Text>
        <Text variant="footnote" tone="secondary">{checked} of {total} checks in place — here is exactly what each means.</Text>
        {signals.map((s) => (
          <View key={s.id} style={{ flexDirection: 'row', gap: 10 }}>
            <Ionicons name={s.ok ? 'checkmark-circle' : 'time-outline'} size={20} color={(s.ok ? colors.success : colors.textSecondary) as string} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="bodyStrong">{s.label}</Text>
              <Text variant="footnote" tone="secondary">{s.detail}</Text>
            </View>
          </View>
        ))}
      </View>
    </GlassCard>
  );
}

const SECTIONS: { id: JourneySectionId; label: string }[] = [
  { id: 'mood', label: 'Mood' }, { id: 'practice', label: 'Practice' },
  { id: 'reflections', label: 'Reflections' }, { id: 'rooms', label: 'Rooms' }, { id: 'goals', label: 'Goals' },
];
/** Journey-memory consent: off by default, per-section sharing, revocable. */
export function JourneyConsentCard() {
  const [consent, setConsent] = useState<JourneyConsent | null>(null);
  useEffect(() => { void getJourneyConsent().then(setConsent); }, []);
  if (!consent) return null;
  const update = (patch: Partial<JourneyConsent>) => void setJourneyConsent(patch).then(setConsent);
  return (
    <GlassCard padding={16} radius="xl">
      <View style={{ gap: 8 }}>
        <Text variant="title3">Your journey, your choice</Text>
        <Text variant="footnote" tone="secondary">
          Coach can remember your story over time so you never start from zero — only if you say yes.
          Notes stay on this device. Sharing with a practitioner is per-section, summary-only, expires in 7 days, and you can revoke it anytime.
        </Text>
        <ListRow title="Remember my journey" subtitle="Turning this off forgets everything immediately"
          trailing={<Switch value={consent.remember} onValueChange={(v) => update({ remember: v })} accessibilityLabel="Remember my journey" />} />
        {consent.remember ? SECTIONS.map((s) => (
          <ListRow key={s.id} title={`Share ${s.label.toLowerCase()} summary`} subtitle="Only when you create a share"
            trailing={<Switch value={consent.shareSections[s.id]} accessibilityLabel={`Share ${s.label}`}
              onValueChange={(v) => update({ shareSections: { ...consent.shareSections, [s.id]: v } })} />} />
        )) : null}
      </View>
    </GlassCard>
  );
}
