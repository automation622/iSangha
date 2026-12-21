import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { SectionHeader, SkeletonCard, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { ContinueCard } from '../../components/practice/ContinueCard';
import { ProgramCard } from '../../components/practice/ProgramCard';
import type { PracticeProgram } from '../../lib/content';

function findContinue(
  programs: PracticeProgram[],
  completed: Set<string>,
  progressFn: (id: string) => number,
): { program: PracticeProgram; day: PracticeProgram['days'][0]; progress: number } | null {
  for (const program of programs) {
    const progress = progressFn(program.id);
    if (progress > 0 && progress < 1) {
      const day = program.days.find((d) => !completed.has(d.id)) ?? program.days[0];
      return { program, day, progress };
    }
  }
  return null;
}

export default function PracticesList() {
  const router = useRouter();
  const { practices, practiceProgress, completedPracticeDays, loading } = useApp();
  const cont = findContinue(practices, completedPracticeDays, practiceProgress);

  return (
    <Screen entrance title="Practices" subtitle="Free programs to sit with, one day at a time — rest days welcome" header="large">
      {loading ? (
        <>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </>
      ) : (
        <>
          {cont ? (
            <ContinueCard
              program={cont.program}
              dayIndex={cont.day.dayIndex}
              totalDays={cont.program.days.length}
              durationMinutes={cont.day.durationMinutes}
              progressValue={cont.progress}
              onBegin={() =>
                router.push(
                  `/practices/session?programId=${cont.program.id}&dayId=${cont.day.id}`,
                )
              }
            />
          ) : null}
          <SectionHeader title="All practices" />
          <View style={{ gap: 12 }}>
            {practices.map((p) => {
              const done = p.days.filter((d) => completedPracticeDays.has(d.id)).length;
              return (
                <ProgramCard
                  key={p.id}
                  program={p}
                  progress={practiceProgress(p.id)}
                  doneDays={done}
                  totalDays={p.days.length}
                  onPress={() => router.push(`/practices/${p.slug}`)}
                />
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}