import { useMemo, useState } from 'react';
import { Linking, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, PressableScale, SectionHeader, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicEmpty, CinematicHero, CinematicRow } from '../../components/product/Cinematic';
import { useToast } from '../../components/shell/Toast';
import { cinematic, cinematicForId } from '../../lib/cinematic';
import { allPractitionerVideos, PRACTITIONER_DISCLAIMER } from '../../lib/practitioners';

export default function PractitionerWatch() {
  const router = useRouter();
  const toast = useToast();
  const topics = useMemo(
    () => ['All', ...Array.from(new Set(allPractitionerVideos.map((v) => v.modality)))],
    [],
  );
  const [topic, setTopic] = useState('All');
  const videos = topic === 'All' ? allPractitionerVideos : allPractitionerVideos.filter((v) => v.modality === topic);

  const open = async (url: string) => {
    if (url.startsWith('/')) { router.push(url as never); return; }
    try {
      await Linking.openURL(url);
    } catch {
      toast.show({ title: "Sorry — that teaching didn't open. Try once more in a moment?", tone: 'warning' });
    }
  };

  return (
    <Screen entrance title="Teachings" subtitle="Free videos from practitioners" header="large" back>
      <CinematicHero
        image={cinematic.ayurveda}
        title="Learn from the community"
        subtitle="Practitioners share their teachings freely. No paywall, no clout — just care, offered."
        height={224}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingRight: 20 }}>
        {topics.map((t) => (
          <Chip key={t} label={t} selected={topic === t} variant="filter" onPress={() => setTopic(t)} />
        ))}
      </ScrollView>
      <SectionHeader title="Videos" />
      {videos.length === 0 ? (
        <CinematicEmpty title="Nothing here yet — that's okay" body="Teachings appear as practitioners join. Another topic may hold something for you today." />
      ) : (
        <View style={{ gap: 12 }}>
          {videos.map((v, i) => (
            <CinematicRow
              key={v.id}
              index={i + 1}
              image={cinematicForId(v.id, 'practitioners', i + 1)}
              title={v.title}
              subtitle={`${v.practitionerName} · ${v.topic}`}
              meta={`${v.minutes} min · free`}
              icon="play-circle-outline"
              onPress={() => open(v.externalUrl)}
            />
          ))}
        </View>
      )}
      <Text variant="footnote" tone="tertiary" align="center">
        {PRACTITIONER_DISCLAIMER}
      </Text>
      <PressableScale onPress={() => router.push('/practitioners/onboard')} accessibilityRole="button" accessibilityLabel="Practitioner? You would be welcome to share a teaching" style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 }}>
        <Text variant="footnote" tone="accent" align="center">Practitioner? You would be welcome to share a teaching</Text>
      </PressableScale>
    </Screen>
  );
}
