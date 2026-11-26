import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, SecondaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { ProgressRing } from '../../components/motion/ProgressRing';
import { StreakFlame } from '../../components/motion/StreakFlame';
import { Skeleton } from '../../components/ui/Skeleton';
import { AnimatedPressable } from '../../components/motion/AnimatedPressable';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { BrandGradient } from '../../components/brand/BrandGradient';
import { LogoMark } from '../../components/brand/LogoMark';
import { CardArtHeader } from '../../components/brand/CardArtHeader';
import { roomArtKey } from '../../lib/categoryArt';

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
    completedPracticeDays,
  } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  const upcoming = rooms.filter((r) => !r.isLive);
  const practiceTotal = todaysPractice?.program.days.length ?? 7;
  const practiceDone = todaysPractice
    ? todaysPractice.program.days.filter((d) => completedPracticeDays.has(d.id)).length
  : 3;
  const practiceFraction = `${practiceDone}/${practiceTotal}`;

  return (
    <Screen title="Home" subtitle={`Welcome back, ${displayName.split(' ')[0]}`} showTabs>
      <StaggeredFadeIn index={0}>
        <BrandGradient variant="navy" style={{ ...styles.hero, borderRadius: 24, padding: spacing.lg }}>
          <View style={styles.heroTop}>
            <LogoMark size={44} />
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text
                style={{
                  fontFamily: 'Barlow_500Medium',
                  fontSize: fontSize.bodySmall,
                  color: 'rgba(255,255,255,0.75)',
                }}
              >
                Your sangha snapshot
              </Text>
              <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading2, color: '#fff' }}>
                {achievementScore !== null ? achievementScore.toFixed(1) : '4.2'}
              </Text>
              <Text style={{ fontFamily: 'Barlow_400Regular', fontSize: fontSize.bodySmall, color: '#E9EFFE' }}>
                Achievement score · peer avg (7d)
              </Text>
            </View>
            <ProgressRing
              progress={(achievementScore ?? 4.2) / 5}
              size={64}
              centerText={achievementScore?.toFixed(1) ?? '4.2'}
              onDark
            />
          </View>
          <View style={styles.heroStats}>
            <View style={styles.statPill}>
              <ProgressRing progress={Math.min(1, karmaBalance / 400)} size={52} centerText={`${karmaBalance}`} onDark />
              <Text style={styles.statLabel}>Karma</Text>
            </View>
            <View style={styles.statPill}>
              <ProgressRing
                progress={practiceDone / practiceTotal}
                size={52}
                centerText={practiceFraction}
                onDark
              />
              <Text style={styles.statLabel}>Practice</Text>
            </View>
            <View style={[styles.statPill, { alignItems: 'center' }]}>
              <StreakFlame streak={practiceStreak} onDark />
              <Text style={[styles.statLabel, { marginTop: 6 }]}>{practiceStreak}-day streak</Text>
            </View>
          </View>
        </BrandGradient>
      </StaggeredFadeIn>

      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
        Today&apos;s practice
      </Text>
      {loading ? (
        <Skeleton height={100} />
      ) : todaysPractice ? (
        <StaggeredFadeIn index={1}>
          <AnimatedPressable onPress={() => router.push(`/practices/${todaysPractice.program.slug}`)}>
            <View
              style={[
                styles.practiceCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: 20,
                },
              ]}
            >
              <CardArtHeader variant="practice" label={todaysPractice.program.title} />
              <View style={{ padding: spacing.md, paddingTop: spacing.sm, gap: 4 }}>
                <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
                  {todaysPractice.day.title}
                </Text>
                <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary }}>
                  {todaysPractice.day.durationMinutes} min guided sit · {practiceFraction} complete
                </Text>
              </View>
            </View>
          </AnimatedPressable>
        </StaggeredFadeIn>
      ) : null}

      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
        Upcoming rooms
      </Text>
      {upcoming.map((room, i) => (
        <StaggeredFadeIn key={room.id} index={i + 2}>
          <AnimatedPressable onPress={() => router.push(`/rooms/${room.id}`)}>
            <View
              style={[
                styles.roomCard,
                { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: 20 },
              ]}
            >
              <CardArtHeader variant={roomArtKey(room.category)} label={room.category} height={72} />
              <View style={{ padding: spacing.md, paddingTop: spacing.sm, gap: 4 }}>
                <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
                  {room.title}
                </Text>
                <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary }}>
                  {room.scheduledAt ?? 'Open circle'}
                </Text>
              </View>
            </View>
          </AnimatedPressable>
        </StaggeredFadeIn>
      ))}

      <View style={[styles.ctaRow, { gap: spacing.sm, marginTop: spacing.md }]}>
        <PrimaryButton
          title="Start practice"
          onPress={() => router.push('/practices')}
          style={styles.ctaBtn}
        />
        <SecondaryButton
          title="Browse courses"
          onPress={() => router.push('/courses')}
          style={styles.ctaBtn}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 16, marginBottom: 4 },
  heroTop: { flexDirection: 'row', alignItems: 'center' },
  heroStats: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  statPill: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  statLabel: {
    fontFamily: 'Barlow_500Medium',
    fontSize: 11,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
    textAlign: 'center',
  },
  practiceCard: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  roomCard: { borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden', marginBottom: 4 },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    width: '100%',
  },
  ctaBtn: {
    flex: 1,
    minHeight: 52,
    alignSelf: 'stretch',
  },
});