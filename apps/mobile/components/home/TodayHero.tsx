import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  GlassSurface,
  GlowOrb,
  PrimaryButton,
  SecondaryButton,
  GhostButton,
  SegmentedProgress,
  Skeleton,
  Text,
} from '@isangha/ui';
import type { PracticeProgram } from '../../lib/content';
import { useTheme } from '../../lib/theme';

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
  const { colors, radius } = useTheme();

  if (loading) {
    return <Skeleton height={248} radius={32} />;
  }

  const state = programComplete ? 'C' : practicedToday ? 'B' : 'A';
  const dayIndex = nextDay?.dayIndex ?? completedCount;
  const minutes = nextDay?.durationMinutes ?? program.days[0]?.durationMinutes ?? 10;

  return (
    <GlassSurface level="card" tint="accent" radius="xxl" padding={24} elevation="e2" style={{ minHeight: 248 }}>
      <View style={{ position: 'absolute', right: -12, top: -8 }}>
        <GlowOrb size={112} mode="idle" />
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
          <Text variant="overline" tone="accent">
            TODAY
          </Text>
          <Text variant="title2" style={{ marginTop: 4, maxWidth: '70%' }}>
            You showed up today
          </Text>
          <Text variant="callout" tone="secondary" style={{ marginTop: 4 }}>
            Day {Math.max(1, completedCount)} complete · see you tomorrow
          </Text>
        </>
      ) : state === 'C' ? (
        <>
          <Text variant="overline" tone="accent">
            TODAY&apos;S PRACTICE
          </Text>
          <Text variant="title2" style={{ marginTop: 4, maxWidth: '70%' }}>
            Path complete
          </Text>
          <Text variant="callout" tone="secondary" style={{ marginTop: 4 }}>
            You finished {program.title}. Choose what&apos;s next.
          </Text>
        </>
      ) : (
        <>
          <Text variant="overline" tone="accent">
            TODAY&apos;S PRACTICE
          </Text>
          <Text variant="title2" style={{ marginTop: 4, maxWidth: '70%' }}>
            {program.title}
          </Text>
          <Text variant="callout" tone="secondary" style={{ marginTop: 4 }}>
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
              title="Begin"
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
            <SecondaryButton title="Explore courses" size="md" onPress={() => router.push('/courses')} />
            <GhostButton
              title="Practice again"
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
    </GlassSurface>
  );
}