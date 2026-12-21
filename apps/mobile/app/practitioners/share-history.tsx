import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Badge,
  Checkbox,
  GhostButton,
  GlassCard,
  PrimaryButton,
  SectionHeader,
  Switch,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicHero } from '../../components/product/Cinematic';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { cinematic } from '../../lib/cinematic';
import {
  buildHistorySummary,
  getPractitioner,
  HISTORY_SHARE_RULES,
  type HistorySectionId,
} from '../../lib/practitioners';
import { marketplaceApi } from '../../lib/marketplaceApi';

export default function ShareHistory() {
  const { practitionerId } = useLocalSearchParams<{ practitionerId?: string }>();
  const router = useRouter();
  const toast = useToast();
  const app = useApp();
  const practitioner = getPractitioner(practitionerId);
  const [selected, setSelected] = useState<Set<HistorySectionId>>(new Set(['practice', 'goals']));
  const [consent, setConsent] = useState(false);
  const [shared, setShared] = useState(false);

  const sections = useMemo(
    () =>
      buildHistorySummary({
        mood: app.moodCheckIns.length ? app.moodCheckIns[app.moodCheckIns.length - 1]!.mood : null,
        practiceStreak: app.practiceStreak,
        completedPracticeDays: app.completedPracticeDays.size,
        completedLessons: app.completedLessons.size,
      }),
    [app.moodCheckIns, app.practiceStreak, app.completedPracticeDays, app.completedLessons],
  );

  const toggle = (id: HistorySectionId, on: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
    setShared(false);
  };

  const canShare = consent && selected.size > 0 && !!practitioner;

  const onShare = async () => {
    if (!canShare) return;
    await marketplaceApi.shareHistory({ practitionerId: practitioner!.id, sections: [...selected], expiresDays: 7 });
    setShared(true);
    toast.show({
      title: `Shared with ${practitioner!.name.split(' ')[0]} for 7 days — you can take it back anytime`,
      tone: 'neutral',
      duration: 2200,
    });
  };

  const onRevoke = async () => {
    await marketplaceApi.revokeShare(practitioner?.id ?? 'local');
    setShared(false);
    setConsent(false);
    toast.show({ title: 'Done — access taken back. Nothing more is shared', tone: 'neutral', duration: 1800 });
  };

  return (
    <Screen entrance title="Share your summary" subtitle="Consent-first, always" header="large" back>
      <CinematicHero
        image={cinematic.splashHero}
        eyebrow="Your journey, your choice"
        title={practitioner ? `Share with ${practitioner.name}` : 'Share with a practitioner'}
        subtitle="A gentle summary of your journey, held privately. Nothing is sent until you say so — and not sharing is completely fine."
        height={224}
      />

      <SectionHeader title="Choose what to share" />
      <View style={{ gap: 12 }}>
        {sections.map((s) => (
          <GlassCard key={s.id}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text variant="headline">{s.label}</Text>
                <Text variant="callout" tone="secondary">{s.summary}</Text>
              </View>
              {s.sensitive ? <Badge label="Sensitive" tone="karma" size="sm" /> : null}
              <Switch
                value={selected.has(s.id)}
                onValueChange={(on) => toggle(s.id, on)}
                accessibilityLabel={`Share ${s.label}`}
              />
            </View>
          </GlassCard>
        ))}
      </View>

      <SectionHeader title="How sharing works" />
      <GlassCard>
        <View style={{ gap: 8 }}>
          {HISTORY_SHARE_RULES.map((rule) => (
            <Text key={rule} variant="callout" tone="secondary">• {rule}</Text>
          ))}
        </View>
      </GlassCard>

      <Checkbox
        checked={consent}
        onChange={(on) => {
          setConsent(on);
          if (!on) setShared(false);
        }}
        label="Yes, share the sections I chose"
        description="For 7 days only, and you can take access back any time. This is not medical advice."
      />

      {shared ? (
        <View style={{ gap: 8 }}>
          <GlassCard>
            <Text variant="headline">Shared, with care ✓</Text>
            <Text variant="callout" tone="secondary" style={{ marginTop: 4 }}>
              {selected.size} section{selected.size === 1 ? '' : 's'} visible to{' '}
              {practitioner?.name} until access expires in 7 days.
            </Text>
          </GlassCard>
          <GhostButton title="Take access back now" onPress={onRevoke} />
          <PrimaryButton title="Done" fullWidth onPress={() => router.back()} />
        </View>
      ) : (
        <PrimaryButton
          title={practitioner ? `Share with ${practitioner.name.split(' ')[0]}` : 'Choose a practitioner first'}
          fullWidth
          disabled={!canShare}
          onPress={onShare}
        />
      )}
      {!practitioner ? (
        <GhostButton title="Browse practitioners" onPress={() => router.replace('/practitioners')} />
      ) : null}
    </Screen>
  );
}
