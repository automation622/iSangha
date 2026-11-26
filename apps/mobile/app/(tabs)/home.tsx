import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ContentCard } from '../../components/ContentCard';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { ProgressRing } from '../../components/motion/ProgressRing';
import { StreakFlame } from '../../components/motion/StreakFlame';
import { Skeleton } from '../../components/ui/Skeleton';
import { AnimatedPressable } from '../../components/motion/AnimatedPressable';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { MoodCheckIn } from '../../components/MoodCheckIn';
import { AiGuideCard } from '../../components/AiGuideCard';

export default function HomeTab() {
  const router = useRouter();
  const {
    displayName,
    loading,
    todaysPractice,
    rooms,
    karmaBalance,
    achievementScore,
    practiceStreak,
    practiceProgress,
    moodToday,
    moodNote,
    setMood,
    setMoodNote,
  } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  const upcoming = rooms.filter((r) => !r.isLive);

  return (
    <Screen title="Home" subtitle={`Welcome back, ${displayName}`} showTabs>
      <StaggeredFadeIn index={0}>
        <MoodCheckIn mood={moodToday} note={moodNote} onSelect={setMood} onNoteChange={setMoodNote} />
      </StaggeredFadeIn>
      <StaggeredFadeIn index={1}>
        <AiGuideCard mood={moodToday} />
      </StaggeredFadeIn>
      <StaggeredFadeIn index={2}>
        <View
          style={[
            styles.hero,
            {
              backgroundColor: colors.baseBlue2,
              borderRadius: 20,
              padding: spacing.lg,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            accessibilityRole="text"
            style={{ fontFamily: 'Barlow_500Medium', color: colors.textSecondary, fontSize: fontSize.bodySmall }}
          >
            Achievement score (7d)
          </Text>
          <Text
            style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading1, color: colors.actionPrimary }}
          >
            {achievementScore !== null ? achievementScore.toFixed(1) : '—'}
          </Text>
          <View style={styles.heroRow}>
            <ProgressRing progress={Math.min(1, karmaBalance / 100)} label="Karma" />
            <View style={{ alignItems: 'flex-end', gap: 8 }}>
              <Text style={{ fontFamily: 'Barlow_600SemiBold', color: colors.textPrimary }}>
                {karmaBalance} karma pts
              </Text>
              <StreakFlame streak={practiceStreak} />
            </View>
          </View>
        </View>
      </StaggeredFadeIn>

      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
        Today&apos;s practice
      </Text>
      {loading ? (
        <Skeleton height={100} />
      ) : todaysPractice ? (
        <StaggeredFadeIn index={3}>
          <AnimatedPressable onPress={() => router.push(`/practices/${todaysPractice.program.slug}`)}>
            <ContentCard
              title={todaysPractice.program.title}
              subtitle={todaysPractice.day.title}
              meta={`${todaysPractice.day.durationMinutes} min · Day ${todaysPractice.day.dayIndex}`}
              right={
                <ProgressRing
                  progress={practiceProgress(todaysPractice.program.id)}
                  size={48}
                />
              }
            />
          </AnimatedPressable>
        </StaggeredFadeIn>
      ) : null}

      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
        Upcoming rooms
      </Text>
      {upcoming.map((room, i) => (
        <StaggeredFadeIn key={room.id} index={i + 2}>
          <AnimatedPressable onPress={() => router.push(`/rooms/${room.id}`)}>
            <ContentCard
              sharedTag={`room-${room.id}`}
              title={room.title}
              subtitle={room.scheduledAt ?? room.category}
            />
          </AnimatedPressable>
        </StaggeredFadeIn>
      ))}

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
        <PrimaryButton title="Practices" onPress={() => router.push('/practices')} style={{ flex: 1 }} />
        <PrimaryButton title="Courses" onPress={() => router.push('/courses')} style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderWidth: StyleSheet.hairlineWidth, gap: 8 },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
});