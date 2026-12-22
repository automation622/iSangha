import { View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  PrimaryButton,
  SecondaryButton,
  GhostButton,
  SegmentedProgress,
  Skeleton,
  Text,
} from '@isangha/ui';
import type { PracticeProgram } from '../../lib/content';
import { useTheme } from '../../lib/theme';
import { cinematic } from '../../lib/cinematic';

type Props = {
  loading: boolean;
  program: PracticeProgram;
  nextDay: PracticeProgram['days'][0] | null;
  practicedToday: boolean;
  programComplete: boolean;
  completedCount: number;
  totalDays: number;
};

export function TodayHero({
  loading,
  program,
  nextDay,
  practicedToday,
  programComplete,
  completedCount,
  totalDays,
}: Props) {
  const router = useRouter();
  const { colors, radius, motion, reduceMotion, hero } = useTheme();

  if (loading) {
    return <Skeleton height={168} radius={28} />;
  }

  const state = programComplete ? 'C' : practicedToday ? 'B' : 'A';
  const dayIndex = nextDay?.dayIndex ?? completedCount;
  const minutes = nextDay?.durationMinutes ?? program.days[0]?.durationMinutes ?? 10;

  return (
    <Animated.View
      entering={
        reduceMotion
          ? undefined
          : FadeInUp.delay(Math.min(1, 5) * 40)
              .springify()
              .damping(motion.spring.snappy.damping)
              .stiffness(motion.spring.snappy.stiffness)
      }
    >
    <View style={{ borderRadius: 28, overflow: 'hidden', padding: 20, backgroundColor: hero.surface, borderWidth: 1, borderColor: hero.border, shadowColor: hero.shadow, shadowOpacity: hero.light ? 0.16 : 0.28, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 8 }}>
      <LinearGradient colors={[...hero.scrim]} start={{x:0,y:0}} end={{x:1,y:1}} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <Image source={cinematic.sunrise} contentFit="cover" cachePolicy="memory-disk" accessible={false} style={{ position: 'absolute', right: 16, top: 16, width: 64, height: 64, borderRadius: 20, opacity: 0.95 }} />
      <View style={{ position: 'absolute', right: 8, top: 4 }}>
        {state === 'B' ? (
          <View
            style={{
              position: 'absolute',
              right: 24,
              top: 24,
              width: 44,
              height: 44,
              borderRadius: radius.lg,
              backgroundColor: colors.successSoft as string,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="checkmark" size={28} color={colors.success as string} />
          </View>
        ) : null}
      </View>

      {state === 'B' ? (
        <>
          <Text variant="overline" style={{ color: hero.eyebrow }}>
            Today
          </Text>
          <Text variant="title3" style={{ marginTop: 4, maxWidth: '85%', color: hero.text }}>
            You showed up today
          </Text>
          <Text variant="callout" style={{ marginTop: 4, color: hero.textSecondary }}>
            Day {Math.max(1, completedCount)}, done gently · rest is practice too
          </Text>
        </>
      ) : state === 'C' ? (
        <>
          <Text variant="overline" style={{ color: hero.eyebrow }}>
            Today&apos;s practice
          </Text>
          <Text variant="title3" style={{ marginTop: 4, maxWidth: '85%', color: hero.text }}>
            You finished this path
          </Text>
          <Text variant="callout" style={{ marginTop: 4, color: hero.textSecondary }}>
            Thank you for walking {program.title}. Rest, or choose what&apos;s next — both are fine.
          </Text>
        </>
      ) : (
        <>
          <Text variant="overline" style={{ color: hero.eyebrow }}>
            Today&apos;s practice
          </Text>
          <Text variant="title3" style={{ marginTop: 4, maxWidth: '85%', color: hero.text }}>
            {program.title}
          </Text>
          <Text variant="callout" style={{ marginTop: 4, color: hero.textSecondary }}>
            Day {dayIndex} of {totalDays} · {minutes} min
          </Text>
          <View style={{ marginTop: 16 }}>
            <SegmentedProgress total={totalDays} completed={completedCount} current={dayIndex} label="Program progress" />
          </View>
        </>
      )}

      {state !== 'A' ? (
        <View style={{ marginTop: 16 }}>
          <SegmentedProgress total={totalDays} completed={completedCount} current={dayIndex} label="Program progress" />
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
        {state === 'A' && nextDay ? (
          <>
            <PrimaryButton
              title="Begin gently"
              icon="play"
              size="md"
              onPress={() =>
                router.push(`/practices/session?programId=${program.id}&dayId=${nextDay.id}`)
              }
            />
            <GhostButton
              title="View program"
              size="md"
              onPress={() => router.push(`/practices/${program.slug}`)}
            />
          </>
        ) : null}
        {state === 'B' ? (
          <>
            <SecondaryButton title="Browse courses" size="md" onPress={() => router.push('/courses')} />
            <GhostButton
              title="Sit again"
              size="md"
              onPress={() =>
                nextDay
                  ? router.push(`/practices/session?programId=${program.id}&dayId=${nextDay.id}`)
                  : router.push(`/practices/${program.slug}`)
              }
            />
          </>
        ) : null}
        {state === 'C' ? (
          <PrimaryButton title="Choose a practice" size="md" onPress={() => router.push('/practices')} />
        ) : null}
      </View>
    </View>
    </Animated.View>
  );
}