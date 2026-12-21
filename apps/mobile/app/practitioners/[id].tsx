import { Linking, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Badge,
  Chip,
  GhostButton,
  GlassCard,
  PrimaryButton,
  SectionHeader,
  SecondaryButton,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicHero, CinematicRow } from '../../components/product/Cinematic';
import { ErrorState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { cinematicForId } from '../../lib/cinematic';
import { DONATION_PRINCIPLE, getPractitioner, PRACTITIONER_DISCLAIMER } from '../../lib/practitioners';
import { PractitionerTrustCard } from '../../components/product/ProductHeadCards';

export default function PractitionerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { practitionerReminders, togglePractitionerReminder } = useApp();
  const practitioner = getPractitioner(id);
  const reminderOn = practitioner ? practitionerReminders.has(practitioner.id) : false;

  if (!practitioner) {
    return (
      <Screen title="Practitioner" back header="large">
        <ErrorState
          title="We couldn't find this practitioner — sorry"
          body="They may have stepped away from the directory, or the link is out of date. The rest of the sangha is still here for you."
          actionLabel="Back to directory"
          onAction={() => router.replace('/practitioners')}
        />
      </Screen>
    );
  }

  const onRemind = () => {
    const next = togglePractitionerReminder(practitioner.id);
    toast.show({
      title: next ? "We'll gently remind you before their next circle" : 'Reminder off — no hard feelings',
      tone: 'neutral',
      duration: 1600,
    });
  };

  const openExternal = async (url: string) => {
    if (url.startsWith('/')) { router.push(url as never); return; }
    try {
      await Linking.openURL(url);
    } catch {
      toast.show({ title: "Sorry — that link didn't open. Try once more in a moment?", tone: 'warning' });
    }
  };

  return (
    <Screen title={practitioner.name} subtitle={practitioner.modality} header="large" back>
      <CinematicHero
        image={cinematicForId(practitioner.id, 'practitioners')}
        eyebrow={practitioner.verified ? 'Verified practitioner' : 'Community practitioner'}
        title={practitioner.name}
        subtitle={`${practitioner.modality} · ${practitioner.yearsLabel}`}
        height={288}
      />

      <GlassCard>
        <Text variant="callout" tone="secondary">{practitioner.bio}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
          {practitioner.focusAreas.map((f) => (
            <Chip key={f} label={f} variant="tag" tone="accent" />
          ))}
        </View>
        <Text variant="footnote" tone="tertiary" style={{ marginTop: 12 }}>
          {practitioner.languages.join(' · ')} — {practitioner.locationLabel}
        </Text>
        <Text variant="footnote" tone="tertiary" style={{ marginTop: 8 }}>
          {DONATION_PRINCIPLE}
        </Text>
      </GlassCard>

      <PractitionerTrustCard practitioner={practitioner} />

      <SectionHeader title="Teachings & videos" actionLabel="All teachings" onAction={() => router.push('/practitioners/watch')} />
      <View style={{ gap: 12 }}>
        {practitioner.videos.map((v, i) => (
          <CinematicRow
            key={v.id}
            index={i + 1}
            image={cinematicForId(v.id, 'practitioners', i + 2)}
            title={v.title}
            subtitle={v.topic}
            meta={`${v.minutes} min · free teaching`}
            icon="play-circle-outline"
            onPress={() => openExternal(v.externalUrl)}
          />
        ))}
      </View>

      <SectionHeader title="Events, sessions & services" />
      <View style={{ gap: 12 }}>
        {practitioner.events.map((ev, i) => (
          <GlassCard key={ev.id}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text variant="headline">{ev.title}</Text>
                <Text variant="footnote" tone="secondary">
                  {ev.whenLabel} · small circle{ev.capacity ? ` · up to ${ev.capacity}` : ''}
                </Text>
                <Text variant="caption" tone="accent">
                  Donation-based · {ev.suggestedDonation ?? 'give what feels right, including nothing'}
                </Text>
              </View>
              <Badge label={ev.kind} tone="karma" size="sm" />
            </View>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton title="Join circle" fullWidth onPress={() => openExternal(ev.externalUrl)} />
            </View>
          </GlassCard>
        ))}
      </View>

      <GlassCard>
        <Text variant="title3">Share your journey, only if you wish</Text>
        <Text variant="callout" tone="secondary" style={{ marginTop: 8 }}>
          Your AI coach holds your history privately. Only if you wish, you can share a gentle
          summary with {practitioner.name.split(' ')[0]} so they can meet you where you are —
          you choose every section, and you can take access back any time.
        </Text>
        <View style={{ marginTop: 14 }}>
          <PrimaryButton
            title="Review what you might share"
            fullWidth
            onPress={() => router.push(`/practitioners/share-history?practitionerId=${practitioner.id}`)}
          />
        </View>
      </GlassCard>

      <View style={{ gap: 8 }}>
        {reminderOn ? (
          <SecondaryButton title="Reminder on" icon="alarm" size="lg" fullWidth onPress={onRemind} />
        ) : (
          <PrimaryButton title="Remind me" icon="alarm-outline" size="lg" fullWidth onPress={onRemind} />
        )}
        <GhostButton title="Back to directory" onPress={() => router.replace('/practitioners')} />
      </View>

      <Text variant="footnote" tone="tertiary" align="center">
        {PRACTITIONER_DISCLAIMER}
      </Text>
    </Screen>
  );
}
