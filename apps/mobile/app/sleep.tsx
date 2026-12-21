import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, PrimaryButton, SectionHeader, Switch, Text } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { CinematicHero, CinematicRow } from '../components/product/Cinematic';
import { StaggeredFadeIn } from '../components/motion/StaggeredFadeIn';
import { cinematic, cinematicAt } from '../lib/cinematic';
import { loadLocal, saveLocal } from '../lib/localStore';

const STORIES = [
  { id: 's1', title: 'The lake at dusk', subtitle: 'A slow walk home under first stars', minutes: 18 },
  { id: 's2', title: 'Monastery rain', subtitle: 'Rain on wood, breath in the hall', minutes: 24 },
  { id: 's3', title: 'Release the day', subtitle: 'Put each thing down, one exhale at a time', minutes: 12 },
];
const TIMERS = [15, 30, 45, 60] as const;

/** Sleep: always-dark cinematic hero, stories, soundscapes, stop timer. */
export default function Sleep() {
  const router = useRouter();
  const [timer, setTimer] = useState<number>(30);
  const [dim, setDim] = useState(true);
  useEffect(() => { void loadLocal('sleep-prefs', { timer: 30, dim: true }).then((p) => { setTimer(p.timer); setDim(p.dim); }); }, []);
  const updateTimer = (t: number) => { setTimer(t); void saveLocal('sleep-prefs', { timer: t, dim }); };
  const updateDim = (d: boolean) => { setDim(d); void saveLocal('sleep-prefs', { timer, dim: d }); };

  const play = (title: string, minutes: number) =>
    router.push(`/player?title=${encodeURIComponent(title)}&minutes=${minutes}&kind=sleep`);

  return (
    <Screen title="Sleep" subtitle="Wind down, screen dim" header="large" background="immersive">
      <CinematicHero
        image={cinematic.sleepMoon}
        eyebrow="Tonight"
        title="Release the day"
        subtitle="12 min · sleep story preview · guided audio not included yet"
        height={320}
      >
        <View style={{ marginTop: 8, alignSelf: 'flex-start' }}>
          <PrimaryButton title="Open tonight's story preview" onPress={() => play('Release the day', 12)} />
        </View>
      </CinematicHero>

      <SectionHeader title="Sleep stories" />
      <View style={{ gap: 12 }}>
        {STORIES.map((s, i) => (
          <CinematicRow
            key={s.id}
            index={1 + i}
            image={cinematicAt('sleep', i + 1)}
            title={s.title}
            subtitle={s.subtitle}
            meta={`${s.minutes} min · preview`}
            icon="moon-outline"
            onPress={() => play(s.title, s.minutes)}
          />
        ))}
      </View>

      <SectionHeader title="Rest timer" />
      <StaggeredFadeIn index={4}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingRight: 8 }}>
          {TIMERS.map((t) => (
            <Chip key={t} label={`${t} min`} selected={timer === t} onPress={() => updateTimer(t)} />
          ))}
        </ScrollView>
        <Text variant="footnote" tone="secondary" style={{ marginTop: 8 }}>
          Preference saved on this device. Automatic fade-out arrives with real audio playback.
        </Text>
      </StaggeredFadeIn>

      <StaggeredFadeIn index={5}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="headline">Dim screen</Text>
            <Text variant="footnote" tone="secondary">Preference saved; screen dimming arrives with the native player</Text>
          </View>
          <Switch value={dim} onValueChange={updateDim} accessibilityLabel="Dim screen" />
        </View>
      </StaggeredFadeIn>
    </Screen>
  );
}
