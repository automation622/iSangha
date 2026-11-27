import { View } from 'react-native';
import { useRouter } from 'expo-router';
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
import { CoverArt, coverFor } from '../../components/ui/CoverArt';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatGreeting, formatTodayLabel, formatScore } from '../../lib/format';
import { useApp } from '../../lib/AppContext';
export default function HomeTab() {
  const router = useRouter();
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
    achievementScore,
    practiceStreak,
    getUser,
  } = useApp();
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
  const cover = course ? coverFor('course', course.slug) : coverFor('course', 'mindful-communication');

  const showZeroCaption = practiceStreak === 0 && karmaBalance === 0;

  const largeTitle = (
    <View style={{ gap: 4 }}>
      <Text variant="overline" tone="tertiary">
        {formatTodayLabel()}
      </Text>
      <Text variant="largeTitle">{formatGreeting(displayName)}</Text>
    </View>
  );

  return (
    <Screen
      title="Today"
      largeTitle={largeTitle}
      header="large"
      headerLeft={<LogoMark variant="glass" size={32} />}
      showTabs
      refreshable
    >
      <GateBanner />

      <TodayHero
        loading={loading}
        program={program}
        nextDay={nextDay}
        practicedToday={practicedToday}
        programComplete={programComplete}
        completedCount={completedCount}
        totalDays={totalDays}
      />

      <SectionHeader title="Your rhythm" first />
      {loading ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Skeleton height={88} style={{ flex: 1 }} />
          <Skeleton height={88} style={{ flex: 1 }} />
          <Skeleton height={88} style={{ flex: 1 }} />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <StatTile
              label="Day streak"
              value={String(practiceStreak)}
              unit="days"
              icon="flame-outline"
              tone="warning"
              caption={showZeroCaption ? 'Builds as you go' : undefined}
              onPress={() => router.push('/practices')}
            />
          </View>
          <View style={{ flex: 1 }}>
            <StatTile
              label="Karma"
              value={String(karmaBalance)}
              icon="sparkles"
              tone="karma"
              onPress={() => router.push('/account/ledger')}
            />
          </View>
          <View style={{ flex: 1 }}>
            <StatTile
              label="Peer score"
              value={formatScore(achievementScore)}
              icon="ribbon-outline"
              tone="accent"
              onPress={() => router.push('/account/karma')}
            />
          </View>
        </View>
      )}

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
          title="Nothing on your calendar"
          body="Find a room that fits your week."
          actionLabel="Find a room"
          onAction={() => router.push('/(tabs)/rooms')}
        />
      ) : (
        <ListGroup>
          {comingUp.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              variant="row"
              getUser={getUser}
              onPress={() => router.push(`/rooms/${room.id}`)}
            />
          ))}
        </ListGroup>
      )}

      {course ? (
        <>
          <SectionHeader title="Keep learning" />
          <PressableScale
            onPress={() => router.push(`/courses/${course.slug}`)}
            accessibilityRole="button"
            accessibilityLabel={course.title}
          >
            <GlassCard padding={0} radius="xl">
              <CoverArt variant={cover.variant} motif={cover.motif} height={88} />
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
        </>
      ) : null}

      <DailyIntention />
    </Screen>
  );
}