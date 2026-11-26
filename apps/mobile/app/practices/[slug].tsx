import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ContentCard } from '../../components/ContentCard';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function PracticeDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { practices, completedPracticeDays } = useApp();
  const { colors, fontSize } = useTheme();
  const program = practices.find((p) => p.slug === slug);

  if (!program) {
    return (
      <Screen title="Practice">
        <Text>Not found</Text>
      </Screen>
    );
  }

  return (
    <Screen title={program.title} showSos={false}>
      <Animated.Text
        sharedTransitionTag={`practice-${slug}`}
        style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary }}
      >
        {program.subtitle}
      </Animated.Text>
      {program.days.map((day) => (
        <ContentCard
          key={day.id}
          title={`Day ${day.dayIndex}: ${day.title}`}
          subtitle={day.guidanceText.slice(0, 64) + '…'}
          meta={completedPracticeDays.has(day.id) ? 'Completed' : `${day.durationMinutes} min`}
        />
      ))}
      <PrimaryButton
        title="Start next session"
        onPress={() => {
          const next = program.days.find((d) => !completedPracticeDays.has(d.id)) ?? program.days[0];
          router.push(`/practices/session?dayId=${next.id}&programId=${program.id}`);
        }}
      />
    </Screen>
  );
}