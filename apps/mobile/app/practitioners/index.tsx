import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, PrimaryButton, SectionHeader, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicEmpty, CinematicHero, CinematicRow } from '../../components/product/Cinematic';
import { cinematic, cinematicForId } from '../../lib/cinematic';
import {
  DONATION_PRINCIPLE,
  PRACTITIONER_DISCLAIMER,
  practitionerModalities,
  seedPractitioners,
} from '../../lib/practitioners';
import { marketplaceApi } from '../../lib/marketplaceApi';

export default function PractitionersList() {
  const router = useRouter();
  const [modality, setModality] = useState<string>('All');
  const [remoteCount, setRemoteCount] = useState(0);
  useEffect(() => { let alive = true; void marketplaceApi.practitioners().then((r) => { if (alive) setRemoteCount(Array.isArray(r) ? r.length : 0); }); return () => { alive = false; }; }, []);
  void remoteCount;

  const filtered = useMemo(
    () =>
      modality === 'All'
        ? seedPractitioners
        : seedPractitioners.filter((p) => p.modality === modality),
    [modality],
  );

  return (
    <Screen entrance refreshable title="Practitioners" subtitle="Community care, donation-based" header="large" back>
      <CinematicHero
        image={cinematic.ayurveda}
        eyebrow="A not-for-profit sangha"
        title="Care without a price tag"
        subtitle={DONATION_PRINCIPLE}
        height={288}
      >
        <View style={{ marginTop: 8, alignSelf: 'flex-start' }}>
          <PrimaryButton title="Watch teachings" onPress={() => router.push('/practitioners/watch')} />
        </View>
      </CinematicHero>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel="Filter by modality"
        style={{ marginHorizontal: -20 }} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20 }}
      >
        {practitionerModalities.map((m) => (
          <Chip key={m} label={m} selected={modality === m} variant="filter" role="radio" onPress={() => setModality(m)} />
        ))}
      </ScrollView>

      <SectionHeader title="Practitioners" />
      {filtered.length === 0 ? (
        <CinematicEmpty title="No one here yet — that's okay" body="Try another kind of practice, or, if it calls to you, host the first circle yourself." icon="flower-outline" actionLabel="Host a session" onAction={() => router.push('/practitioners/host')} />
      ) : (
        <View style={{ gap: 12 }}>
          {filtered.map((p, i) => (
            <CinematicRow
              key={p.id}
              index={i + 1}
              image={cinematicForId(p.id, 'practitioners', i + 1)}
              title={p.name}
              subtitle={`${p.modality} · ${p.languages.join(', ')}`}
              meta={p.focusAreas.slice(0,2).join(' · ')}
              icon="chevron-forward"
              onPress={() => router.push(`/practitioners/${p.id}`)}
            />
          ))}
        </View>
      )}

      <SectionHeader title="Share your care" />
      <View style={{ gap: 12 }}>
        <CinematicRow
          index={7}
          image={cinematic.roomCircle}
          title="Host an event, session or service"
          subtitle="Small circles, donation-based, no fixed price"
          meta="Anyone can host — you would be welcome"
          icon="add-circle-outline"
          onPress={() => router.push('/practitioners/host')}
        />
        <CinematicRow
          index={8}
          image={cinematic.circleDusk}
          title="Join as a practitioner"
          subtitle="Share videos, teachings and donation sessions"
          meta="A gentle review, community first"
          icon="leaf-outline"
          onPress={() => router.push('/practitioners/onboard')}
        />
      </View>

      <Text variant="footnote" tone="tertiary" align="center">
        {PRACTITIONER_DISCLAIMER}
      </Text>
    </Screen>
  );
}
