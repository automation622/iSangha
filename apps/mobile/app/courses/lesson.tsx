import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function LessonPlayer() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string; slug: string }>();
  const router = useRouter();
  const { courses, completeLesson } = useApp();
  const { colors } = useTheme();
  const lesson = courses.flatMap((c) => c.lessons).find((l) => l.id === lessonId);

  return (
    <Screen title={lesson?.title ?? 'Lesson'}>
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textPrimary, lineHeight: 24 }}>
        {lesson?.body}
      </Text>
      <PrimaryButton
        title="Complete lesson"
        onPress={() => {
          if (lessonId) completeLesson(String(lessonId));
          router.back();
        }}
      />
    </Screen>
  );
}