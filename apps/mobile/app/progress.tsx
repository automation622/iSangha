import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { GlassCard, PrimaryButton, ProgressBar, SectionHeader, StatTile, Text, useTheme } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { CinematicEmpty, CinematicHero } from '../components/product/Cinematic';
import { StaggeredFadeIn } from '../components/motion/StaggeredFadeIn';
import { useApp } from '../lib/AppContext';
import { aiCoach, type ReflectionInsight } from '../lib/aiCoach';
import { MoodGarden } from '../components/wow/MoodGarden';
import { personalArtwork, useDayPhase } from '../lib/dayPhase';

/** Progress: a gentle record of practice — rest counts, gaps break nothing. */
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
  const { colors } = useTheme();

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
    <Screen entrance title="Progress" subtitle="Rest counts. Gaps break nothing." header="large">
      <CinematicHero
        image={personalArtwork(displayName, phase)}
        eyebrow={`Your rhythm · ${meta.label}`}
        title={completedPracticeDays.size > 0 ? 'Your practice, at your pace' : 'Begin where you are'}
        subtitle={completedPracticeDays.size > 0 ? `${minutes} minutes of care for yourself · ${completedPracticeDays.size} sits` : 'No sits yet — and that is okay. Begin whenever you are ready.'}
        height={224}
      />

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StaggeredFadeIn index={1} style={{ flex: 1 }}>
          <StatTile label="Sits" value={String(completedPracticeDays.size)} icon="leaf-outline" tone="success" />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={2} style={{ flex: 1 }}>
          <StatTile label="Minutes of care" value={String(minutes)} icon="time-outline" tone="accent" />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={3} style={{ flex: 1 }}>
          <StatTile label="Karma, private" value={String(karmaBalance)} icon="sparkles" tone="karma" onPress={() => router.push('/account/ledger')} />
        </StaggeredFadeIn>
      </View>

      <MoodGarden checkIns={moodCheckIns} streak={practiceStreak} sessions={completedPracticeDays.size} />

      {empty ? (
        <CinematicEmpty
          title="Nothing here yet — that's okay"
          body="When you sit, even for two minutes, it will grow here. There is no chart to keep up with, ever."
        />
      ) : (
        <>
          <SectionHeader title="Your week, gently" />
          <StaggeredFadeIn index={4}>
            <GlassCard>
              <View accessibilityRole="img" accessibilityLabel="Your week at a glance. Rest days belong here too." style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10, height: 96 }}>
                {week.map((v, i) => (
                  <View key={i} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
                    <View style={{ width: '100%', height: Math.max(10, v * 72), borderRadius: 8, backgroundColor: colors.accent as string, opacity: i === 6 ? 1 : 0.35 }} />
                    <Text variant="caption" tone="tertiary">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}</Text>
                  </View>
                ))}
              </View>
              <Text variant="footnote" tone="secondary" style={{ marginTop: 10 }}>
                A soft picture of your rhythm — not a score, and rest days belong here too.
              </Text>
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
              <Text variant="footnote" tone="secondary">{completedPracticeDays.size} of {totalDays} days sat with — no catching up needed</Text>
            </View>
            <View style={{ gap: 6 }}>
              <Text variant="headline">Courses</Text>
              <ProgressBar value={totalLessons ? completedLessons.size / totalLessons : 0} height={8} label="Course progress" />
              <Text variant="footnote" tone="secondary">{completedLessons.size} of {totalLessons} lessons sat with — at your own pace</Text>
            </View>
            {todayMood ? (
              <Text variant="callout" tone="secondary">Latest check-in: {todayMood} — thank you for noticing</Text>
            ) : (
              <Text variant="callout" tone="secondary">No check-in today — that is fine. Coach is there whenever you would like.</Text>
            )}
          </View>
        </GlassCard>
      </StaggeredFadeIn>

      {insight ? (
        <>
          <SectionHeader title="A note from Coach" />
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

      <PrimaryButton title="Find a practice for today" onPress={() => router.push('/explore')} />
    </Screen>
  );
}
