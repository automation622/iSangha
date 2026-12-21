import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { cinematic, NAVY_SCRIM_SOFT } from '../../lib/cinematic';
import { useRouter } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import {
  GlassCard,
  ListGroup,
  PressableScale,
  ProgressBar,
  SectionHeader,
  Skeleton,
  StatTile,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/brand/LogoMark';
import { GateBanner } from '../../components/home/GateBanner';
import { TodayHero } from '../../components/home/TodayHero';
import { DailyIntention } from '../../components/home/DailyIntention';
import { RoomCard } from '../../components/rooms/RoomCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatGreeting, formatTodayLabel } from '../../lib/format';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { FreeForeverCard, LocalSosCard } from '../../components/vision/VisionCards';
import { CinematicHero, TAB_HERO_HEIGHT } from '../../components/product/Cinematic';
import { personalArtwork, useDayPhase } from '../../lib/dayPhase';
import { MoodGarden } from '../../components/wow/MoodGarden';
import { SharedElementSource } from '../../components/motion/SharedElement';
import { TiltCard } from '../../components/motion/TiltCard';
import { cinematicForId } from '../../lib/cinematic';
export default function HomeTab() {
  const router = useRouter();
  const { motion, reduceMotion } = useTheme();
  // Mount-only cascade: banner 0, hero 1, tiles 2-4, rows/course capped at 5.
  const entering = (index: number) =>
    reduceMotion
      ? undefined
      : FadeInUp.delay(Math.min(index, 5) * 40)
          .springify()
          .damping(motion.spring.snappy.damping)
          .stiffness(motion.spring.snappy.stiffness);
  const {
    displayName,
    loading,
    activeProgram,
    practicedToday,
    completedPracticeDays,
    rooms,
    roomReminders,
    courses,
    completedLessons,
    karmaBalance,
    practiceStreak,
    moodCheckIns,
    getUser,
  } = useApp();
  const { phase, meta } = useDayPhase();
  const program = activeProgram;
  const totalDays = program.days.length;
  const completedCount = program.days.filter((d) => completedPracticeDays.has(d.id)).length;
  const programComplete = program.days.every((d) => completedPracticeDays.has(d.id));
  const nextDay = program.days.find((d) => !completedPracticeDays.has(d.id)) ?? null;

  const comingUp = [...rooms]
    .sort((a, b) => {
      const ar = roomReminders.has(a.id) ? 0 : a.isLive ? 1 : 2;
      const br = roomReminders.has(b.id) ? 0 : b.isLive ? 1 : 2;
      if (ar !== br) return ar - br;
      return 0;
    })
    .slice(0, 2);

  const course =
    courses.find((c) => {
      const done = c.lessons.filter((l) => completedLessons.has(l.id)).length;
      return done > 0 && done < c.lessons.length;
    }) ?? courses[0];

  const courseDone = course?.lessons.filter((l) => completedLessons.has(l.id)).length ?? 0;
  const nextLesson = course?.lessons.find((l) => !completedLessons.has(l.id));

  const showZeroCaption = practiceStreak === 0 && karmaBalance === 0;

  return (
    <Screen
      title="Today"
      hero={
        <CinematicHero
          image={personalArtwork(displayName, phase)}
          eyebrow={`${formatTodayLabel()} · ${meta.label}`}
          title={formatGreeting(displayName)}
          subtitle={meta.line}
          height={TAB_HERO_HEIGHT}
          aurora="home"
        />
      }
      headerLeft={<LogoMark variant="glass" size={32} />}
      showTabs
      refreshable
    >
      <GateBanner />

      <SectionHeader title="Sit with people" actionLabel="All rooms" onAction={() => router.push('/(tabs)/rooms')} />
      <Animated.View entering={entering(1)}>
        <TiltCard>
        <PressableScale onPress={() => router.push('/soul-sync')} scaleTo={0.985} haptic="light" accessibilityRole="button" accessibilityLabel="Soul Sync — circles that may fit you">
          <CinematicHero
            image={cinematic.roomCircle}
            eyebrow="Soul Sync · small circles"
            title="People who may understand your journey"
            subtitle="No followers and nothing to perform. A 1-on-1 chat opens only after a room, and only if you both choose it."
            height={224}
          />
        </PressableScale>
        </TiltCard>
      </Animated.View>

      <TodayHero
        loading={loading}
        program={program}
        nextDay={nextDay}
        practicedToday={practicedToday}
        programComplete={programComplete}
        completedCount={completedCount}
        totalDays={totalDays}
      />

      <SectionHeader title="Explore" actionLabel="See all" onAction={() => router.push('/explore')} />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[
          { label: 'Breathing', route: '/breathing', image: cinematic.breathwork },
          { label: 'Sleep', route: '/sleep', image: cinematic.sleepMoon },
          { label: 'Progress', route: '/progress', image: cinematic.circleDusk },
        ].map((item, i) => (
          <Animated.View key={item.route} entering={entering(2 + i)} style={{ flex: 1 }}>
            <PressableScale onPress={() => router.push(item.route as never)} scaleTo={0.97} haptic="light" accessibilityRole="button" accessibilityLabel={item.label}>
              <View style={{ height: 96, borderRadius: 24, backgroundColor: '#0A0F1E', overflow: 'hidden', justifyContent: 'flex-end', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)' }}>
                <Image source={item.image} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" />
                <LinearGradient colors={[...NAVY_SCRIM_SOFT]} style={{ position: 'absolute', width: '100%', height: '100%' }} />
                <Text variant="headline" tone="immersive" align="center" style={{ paddingBottom: 16 }}>{item.label}</Text>
              </View>
            </PressableScale>
          </Animated.View>
        ))}
      </View>

      <SectionHeader title="Your rhythm" />
      {loading ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Skeleton height={88} style={{ flex: 1 }} />
          <Skeleton height={88} style={{ flex: 1 }} />
          <Skeleton height={88} style={{ flex: 1 }} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Animated.View entering={entering(2)} style={{ flex: 1 }}>
            <StatTile
              label="Recent rhythm"
              value={String(practiceStreak)}
              unit="days"
              icon="leaf-outline"
              tone="accent"
              caption={showZeroCaption ? 'Begin whenever you are ready' : 'Rest days count too'}
              onPress={() => router.push('/practices')}
            />
          </Animated.View>
          <Animated.View entering={entering(3)} style={{ flex: 1 }}>
            <StatTile
              label="Karma"
              caption="Gratitude, not a score"
              value={String(karmaBalance)}
              icon="sparkles"
              tone="karma"
              onPress={() => router.push('/account/ledger')}
            />
          </Animated.View>
        </View>
      )}

      <MoodGarden checkIns={moodCheckIns} streak={practiceStreak} sessions={completedPracticeDays.size} />
      <PressableScale onPress={() => router.push('/reflection/share-card')} scaleTo={0.985} haptic="light" accessibilityRole="button" accessibilityLabel="Share a reflection, if you would like">
        <GlassCard compact>
          <Text variant="headline">Share a reflection, if you'd like</Text>
          <Text variant="footnote" tone="secondary">Your words, held gently on {meta.label.toLowerCase()} artwork. Share only if it feels right.</Text>
        </GlassCard>
      </PressableScale>

      <SectionHeader title="Coming up" actionLabel="See all" onAction={() => router.push('/(tabs)/rooms')} />
      {loading ? (
        <ListGroup>
          <Skeleton height={56} />
          <Skeleton height={56} />
        </ListGroup>
      ) : comingUp.length === 0 ? (
        <EmptyState
          compact
          illustration="rooms"
          title="Nothing planned — that's okay"
          body="When you would like company, a circle will be here."
          actionLabel="Find my circle"
          onAction={() => router.push('/(tabs)/rooms')}
        />
      ) : (
        <ListGroup>
          {comingUp.map((room, index) => (
            <Animated.View key={room.id} entering={entering(5 + index)}>
              <SharedElementSource payload={{ image: cinematicForId(room.id, 'rooms', index), title: room.title, subtitle: room.category }} onNavigate={() => router.push(`/rooms/${room.id}`)}>
                {(open) => (
              <RoomCard
                index={index}
                room={room}
                variant="row"
                getUser={getUser}
                onPress={open}
              />
                )}
              </SharedElementSource>
            </Animated.View>
          ))}
        </ListGroup>
      )}

      {course ? (
        <>
          <SectionHeader title="Learn at your pace" />
          <Animated.View entering={entering(5)}>
          <PressableScale
            onPress={() => router.push(`/courses/${course.slug}`)}
            scaleTo={0.985}
            haptic="light"
            accessibilityRole="button"
            accessibilityLabel={course.title}
          >
            <GlassCard padding={0} radius="xl">
              <View style={{ height: 140 }}><Image source={cinematic.heroDawn} style={{ width: '100%', height: '100%' }} resizeMode="cover" /><LinearGradient colors={[...NAVY_SCRIM_SOFT]} style={{ position: 'absolute', width: '100%', height: '100%' }} /></View>
              <View style={{ padding: 16, gap: 8 }}>
                <Text variant="headline">{course.title}</Text>
                <Text variant="footnote" tone="secondary">
                  {nextLesson
                    ? `Lesson ${courseDone + 1} of ${course.lessons.length} · ${nextLesson.minutes} min read`
                    : `${course.lessons.length} lessons · ${course.lessons.reduce((s, l) => s + l.minutes, 0)} min`}
                </Text>
                <ProgressBar value={courseDone / course.lessons.length} height={6} label="Course progress" />
              </View>
            </GlassCard>
          </PressableScale>
          </Animated.View>
        </>
      ) : null}

      <LocalSosCard index={5} onSos={() => router.push('/sos')} />
      <FreeForeverCard index={5} onDonate={() => router.push('/donate')} />
      <DailyIntention />
    </Screen>
  );
}