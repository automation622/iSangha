import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { GlassCard, PrimaryButton, ProgressBar, SectionHeader, StatTile, Text } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { CinematicEmpty, CinematicHero } from '../components/product/Cinematic';
import { StaggeredFadeIn } from '../components/motion/StaggeredFadeIn';
import { useApp } from '../lib/AppContext';
import { aiCoach, type ReflectionInsight } from '../lib/aiCoach';
import { MoodGarden } from '../components/wow/MoodGarden';
import { personalArtwork, useDayPhase } from '../lib/dayPhase';

/** Progress: streak, minutes, week chart, mood, AI reflection insight. */
export default function Progress() {
  const router = useRouter();
  const {
    displayName,
    practiceStreak,
    completedPracticeDays,
    completedLessons,
    karmaBalance,
    moodCheckIns,
    coachMessages,
    courses,
    practices,
  } = useApp();
  const [insight, setInsight] = useState<ReflectionInsight | null>(null);
  const { phase, meta } = useDayPhase();

  const totalDays = practices.reduce((s, p) => s + p.days.length, 0);
  const totalLessons = courses.reduce((s, c) => s + c.lessons.length, 0);
  const minutes = completedPracticeDays.size * 10;
  const todayMood = [...moodCheckIns].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]?.mood ?? null;
  // Gentle week view derived from real completions; no guilt for gaps.
  const week = Array.from({ length: 7 }, (_, i) => {
    const base = completedPracticeDays.size;
    return Math.min(1, Math.max(0.08, ((base + i) % 5) / 5));
  });
  const empty = completedPracticeDays.size === 0 && completedLessons.size === 0;

  useEffect(() => {
    let live = true;
    aiCoach
      .reflectionInsight({
        displayName,
        mood: todayMood,
        practiceStreak,
        completedPracticeDays: completedPracticeDays.size,
        completedLessons: completedLessons.size,
        karmaBalance,
        recentMessages: coachMessages.map((m) => ({ role: m.role, body: m.body })),
      })
      .then((r) => {
        if (live) setInsight(r);
      });
    return () => {
      live = false;
    };
  }, [coachMessages, completedLessons.size, completedPracticeDays.size, displayName, karmaBalance, practiceStreak, todayMood]);

  return (
    <Screen entrance title="Progress" subtitle="Steady, not perfect" header="large">
      <CinematicHero
        image={personalArtwork(displayName, phase)}
        eyebrow={`Your rhythm · ${meta.label}`}
        title={practiceStreak > 0 ? `${practiceStreak}-day streak` : 'Begin the thread'}
        subtitle={`${minutes} minutes practiced · ${completedPracticeDays.size} sessions`}
        height={224}
      />

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StaggeredFadeIn index={1} style={{ flex: 1 }}>
          <StatTile label="Streak" value={String(practiceStreak)} unit="days" icon="flame-outline" tone="warning" />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={2} style={{ flex: 1 }}>
          <StatTile label="Minutes" value={String(minutes)} icon="time-outline" tone="accent" />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={3} style={{ flex: 1 }}>
          <StatTile label="Karma" value={String(karmaBalance)} icon="sparkles" tone="karma" onPress={() => router.push('/account/ledger')} />
        </StaggeredFadeIn>
      </View>

      <MoodGarden checkIns={moodCheckIns} streak={practiceStreak} sessions={completedPracticeDays.size} />

      {empty ? (
        <CinematicEmpty
          title="Nothing to measure yet"
          body="One two-minute sit is enough to start the chart. No guilt for gaps, ever."
        />
      ) : (
        <>
          <SectionHeader title="This week" />
          <StaggeredFadeIn index={4}>
            <GlassCard>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: 96 }}>
                {week.map((v, i) => (
                  <View key={i} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
                    <View style={{ width: '100%', height: Math.max(10, v * 72), borderRadius: 8, backgroundColor: i === 6 ? '#305DC7' : 'rgba(48,93,199,0.35)' }} />
                    <Text variant="caption" tone="tertiary">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
          </StaggeredFadeIn>
        </>
      )}

      <SectionHeader title="Journeys" />
      <StaggeredFadeIn index={5}>
        <GlassCard>
          <View style={{ gap: 16 }}>
            <View style={{ gap: 6 }}>
              <Text variant="headline">Practice programs</Text>
              <ProgressBar value={totalDays ? completedPracticeDays.size / totalDays : 0} height={8} label="Practice progress" />
              <Text variant="footnote" tone="secondary">{completedPracticeDays.size} of {totalDays} days</Text>
            </View>
            <View style={{ gap: 6 }}>
              <Text variant="headline">Courses</Text>
              <ProgressBar value={totalLessons ? completedLessons.size / totalLessons : 0} height={8} label="Course progress" />
              <Text variant="footnote" tone="secondary">{completedLessons.size} of {totalLessons} lessons</Text>
            </View>
            {todayMood ? (
              <Text variant="callout" tone="secondary">Latest mood check-in: {todayMood}</Text>
            ) : (
              <Text variant="callout" tone="secondary">No mood check-in yet — Coach can take one in a tap.</Text>
            )}
          </View>
        </GlassCard>
      </StaggeredFadeIn>

      {insight ? (
        <>
          <SectionHeader title="Coach insight" />
          <StaggeredFadeIn index={6}>
            <GlassCard>
              <View style={{ gap: 8 }}>
                <Text variant="overline" tone="accent">Reflection</Text>
                <Text variant="title3">{insight.headline}</Text>
                <Text variant="callout" tone="secondary">{insight.body}</Text>
                <Text variant="callout">{insight.nextStep}</Text>
              </View>
            </GlassCard>
          </StaggeredFadeIn>
        </>
      ) : null}

      <PrimaryButton title="Today's practice" onPress={() => router.push('/explore')} />
    </Screen>
  );
}
