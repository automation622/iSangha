import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Badge,
  GhostButton,
  GlassCard,
  ListGroup,
  PrimaryButton,
  ProgressRing,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ErrorState } from '../../components/ui/EmptyState';
import { CoverArt, coverFor } from '../../components/ui/CoverArt';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { DayRow } from '../../components/practice/DayRow';
import { practiceMetaFor } from '../../components/practice/practiceMeta';
import { useToast } from '../../components/shell/Toast';

export default function PracticeDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { practices, completedPracticeDays } = useApp();
  const { radius } = useTheme();
  const { show: toast } = useToast();
  const program = practices.find((p) => p.slug === slug);

  if (!program) {
    return (
      <Screen header="large" title="Practice">
        <ErrorState
          title="We couldn't find this practice"
          body="It may have been removed or the link is out of date."
          actionLabel="Back to practices"
          onAction={() => router.replace('/practices')}
        />
      </Screen>
    );
  }

  const meta = practiceMetaFor(program.slug);
  const cover = coverFor('program', program.slug);
  const doneCount = program.days.filter((d) => completedPracticeDays.has(d.id)).length;
  const nextDay = program.days.find((d) => !completedPracticeDays.has(d.id));
  const complete = !nextDay;
  const progress = doneCount / program.days.length;

  const openSession = (dayId: string) => {
    router.push(`/practices/session?programId=${program.id}&dayId=${dayId}`);
  };

  return (
    <Screen
      header="large"
      largeTitle
      title={program.title}
      footer={
        complete ? (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <GhostButton title="More practices" onPress={() => router.replace('/practices')} style={{ flex: 1 }} />
            <PrimaryButton
              title="Practice again"
              onPress={() => openSession(program.days[0]!.id)}
              style={{ flex: 1 }}
            />
          </View>
        ) : (
          <PrimaryButton
            title={nextDay ? `Begin Day ${nextDay.dayIndex}` : 'Begin'}
            onPress={() => nextDay && openSession(nextDay.id)}
          />
        )
      }
    >
      <CoverArt variant={cover.variant} motif={cover.motif} height={168} radius={radius.xl} />
      <Text variant="title1">{program.title}</Text>
      <Text variant="callout" tone="secondary">
        {program.subtitle}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Badge icon="calendar-outline" label={meta.metaLine} />
        <Badge icon="time-outline" label={meta.minutesLabel} />
      </View>
      <GlassCard>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <ProgressRing value={progress} size={48} label="Program progress">
            <Text variant="caption">{doneCount}</Text>
          </ProgressRing>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="bodyStrong">
              {doneCount} of {program.days.length} days sat with
            </Text>
            <Text variant="footnote" tone="secondary">
              {nextDay ? `Next, whenever you are ready: Day ${nextDay.dayIndex}` : 'You have sat with every day — begin again anytime'}
            </Text>
          </View>
        </View>
      </GlassCard>
      <Text variant="overline" tone="tertiary">
        DAYS
      </Text>
      <ListGroup>
        {program.days.map((day) => {
          const isDone = completedPracticeDays.has(day.id);
          const isNext = nextDay?.id === day.id;
          const status = isDone ? 'done' : isNext ? 'next' : 'later';
          return (
            <DayRow
              key={day.id}
              dayIndex={day.dayIndex}
              title={day.title}
              durationMinutes={day.durationMinutes}
              guidance={day.guidanceText}
              status={status}
              onPress={() => {
                if (status === 'later' && nextDay) {
                  toast({ title: `Day ${nextDay.dayIndex} is waiting gently — begin there when you are ready`, tone: 'neutral' });
                  return;
                }
                openSession(day.id);
              }}
            />
          );
        })}
      </ListGroup>
    </Screen>
  );
}