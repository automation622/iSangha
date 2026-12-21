import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, PrimaryButton, SectionHeader, SkeletonCard } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { CinematicEmpty, CinematicHero, CinematicRow } from '../components/product/Cinematic';
import { cinematic, cinematicAt, cinematicForId } from '../lib/cinematic';
import { useApp } from '../lib/AppContext';

const FILTERS = ['All', 'Sleep', 'Focus', 'Anxiety', 'Breathing'] as const;

export default function Explore() {
  const router = useRouter();
  const { courses, practices, rooms, loading } = useApp();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const live = rooms.filter((r) => r.isLive);

  const show = (tag: string) => filter === 'All' || tag === filter;

  return (
    <Screen entrance refreshable title="Explore" subtitle="Begin where you are — everything here is free" header="large">
      <CinematicHero
        image={cinematic.heroDawn}
        eyebrow="A gentle suggestion"
        title="Morning sitting at sunrise"
        subtitle="10 min · session timer preview · begin where you are"
      >
        <View style={{ marginTop: 8, alignSelf: 'flex-start' }}>
          <PrimaryButton
            title="Begin practice"
            onPress={() => router.push('/player?title=Morning%20sitting&minutes=10&kind=meditation')}
          />
        </View>
      </CinematicHero>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel="Filter explore"
        style={{ marginHorizontal: -20 }} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20 }}
      >
        {FILTERS.map((f) => (
          <Chip key={f} label={f} selected={filter === f} variant="filter" role="radio" onPress={() => setFilter(f)} />
        ))}
      </ScrollView>

      {loading ? (
        <View accessible accessibilityLabel="Loading explore" accessibilityState={{ busy: true }} style={{ gap: 12 }}>
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : (
        <>
          {show('Breathing') ? (
            <>
              <SectionHeader title="Breathing" />
              <CinematicRow index={1} image={cinematic.breathwork} title="4 · 4 · 6 calm" subtitle="Longer exhale, softer shoulders" meta="2 min" icon="play-circle-outline" onPress={() => router.push('/breathing')} />
            </>
          ) : null}

          {show('Sleep') ? (
            <>
              <SectionHeader title="Sleep" />
              <CinematicRow index={2} image={cinematic.sleepMoon} title="Release the day" subtitle="Sleep story preview · guided audio not included yet" meta="12 min · timer included" icon="moon-outline" onPress={() => router.push('/sleep')} />
            </>
          ) : null}

          {show('Focus') ? (
            <>
              <SectionHeader title="Courses" actionLabel="See all" onAction={() => router.push('/courses')} />
              {courses.length === 0 ? (
                <CinematicEmpty title="No courses yet" body="Courses are being prepared with care. Meanwhile, a short breathing practice is here for you." icon="book-outline" actionLabel="Try breathing" onAction={() => router.push('/breathing')} />
              ) : (
              <View style={{ gap: 12 }}>
                {courses.map((c, i) => (
                  <CinematicRow
                    key={c.id}
                    index={3 + i}
                    image={cinematicForId(c.id, 'courses', i)}
                    title={c.title}
                    subtitle={c.summary}
                    meta={`${c.lessons.length} lessons · ${c.lessons.reduce((s, l) => s + l.minutes, 0)} min`}
                    onPress={() => router.push(`/courses/${c.slug}`)}
                  />
                ))}
              </View>
              )}
            </>
          ) : null}

          {show('Anxiety') ? (
            <>
              <SectionHeader title="Programs" actionLabel="See all" onAction={() => router.push('/practices')} />
              {practices.length === 0 ? (
                <CinematicEmpty title="No programs yet" body="Programs are on their way. Tonight, if you like, a sleep story can hold the space." icon="moon-outline" actionLabel="Open sleep" onAction={() => router.push('/sleep')} />
              ) : (
              <View style={{ gap: 12 }}>
                {practices.map((p, i) => (
                  <CinematicRow
                    key={p.id}
                    index={3 + i}
                    image={cinematicForId(p.id, 'explore', i + 2)}
                    title={p.title}
                    subtitle={p.subtitle}
                    meta={`${p.days.length} days`}
                    onPress={() => router.push(`/practices/${p.slug}`)}
                  />
                ))}
              </View>
              )}
            </>
          ) : null}

          <SectionHeader title="Practitioners & teachings" actionLabel="Meet them" onAction={() => router.push('/practitioners')} />
          <View style={{ gap: 12 }}>
            <CinematicRow index={4} image={cinematic.ayurveda} title="Alternative medicine practitioners" subtitle="Donation-based · nobody turned away" meta="Breathwork · Yoga · Ayurveda · Sound" icon="flower-outline" onPress={() => router.push('/practitioners')} />
            <CinematicRow index={5} image={cinematic.circleDusk} title="Free teachings & videos" subtitle="Teachings offered freely, open to everyone" meta="Free for everyone" icon="play-circle-outline" onPress={() => router.push('/practitioners/watch')} />
            <CinematicRow index={6} image={cinematic.roomCircle} title="Host an event or session" subtitle="Small circles, donation-based" meta="Offer a circle, if you would like" icon="add-circle-outline" onPress={() => router.push('/practitioners/host')} />
          </View>

          <SectionHeader title="Live now" actionLabel="All rooms" onAction={() => router.push('/(tabs)/rooms')} />
          {live.length === 0 ? (
            <CinematicEmpty title="No circle is live right now" body="Circles gather through the day. You are welcome whenever one calls to you." icon="people-outline" actionLabel="See upcoming rooms" onAction={() => router.push('/(tabs)/rooms')} />
          ) : (
            <View style={{ gap: 12 }}>
              {live.slice(0, 3).map((r, i) => (
                <CinematicRow
                  key={r.id}
                  index={4 + i}
                  image={cinematicAt('rooms', i + 1)}
                  title={r.title}
                  subtitle="A small circle, sitting together now"
                  meta="Live now"
                  icon="radio-outline"
                  onPress={() => router.push(`/rooms/${r.id}`)}
                />
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}
