import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GhostButton, GlassSurface, PrimaryButton, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ErrorState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { LESSON_CONTENT } from '../../components/courses/lessonContent';
import { formatDuration } from '../../lib/format';
import { useToast } from '../../components/shell/Toast';
import { KARMA_POINT_VALUES } from '@isangha/shared';

export default function LessonPlayer() {
  const { lessonId, slug } = useLocalSearchParams<{ lessonId: string; slug: string }>();
  const router = useRouter();
  const { courses, completedLessons, completeLesson } = useApp();
  const { colors, layout } = useTheme();
  const { show: toast } = useToast();

  const course = courses.find((c) => c.slug === slug);
  const lesson = course?.lessons.find((l) => l.id === lessonId);

  if (!course || !lesson) {
    return (
      <Screen header="large" title="Lesson">
        <ErrorState
          title="We couldn't find this lesson"
          body="It may have been removed or the link is out of date."
          actionLabel="Back to courses"
          onAction={() => router.replace('/courses')}
        />
      </Screen>
    );
  }

  const lessonIndex = course.lessons.findIndex((l) => l.id === lesson.id) + 1;
  const paragraphs = LESSON_CONTENT[lesson.id]?.paragraphs ?? [lesson.body];
  const done = completedLessons.has(lesson.id);
  const nextLesson = course.lessons.find((l) => !completedLessons.has(l.id) && l.id !== lesson.id);
  const allDoneAfter =
    !done && course.lessons.every((l) => completedLessons.has(l.id) || l.id === lesson.id);

  const goNext = () => {
    if (nextLesson) {
      router.replace(`/courses/lesson?slug=${slug}&lessonId=${nextLesson.id}`);
    } else {
      router.replace(`/courses/${slug}`);
    }
  };

  const onMarkComplete = () => {
    completeLesson(lesson.id);
    toast({
      title: `+${KARMA_POINT_VALUES.lesson_complete} karma · Lesson complete`,
      tone: 'karma',
    });
    if (allDoneAfter) {
      setTimeout(() => router.replace(`/courses/${slug}`), 500);
    }
  };

  return (
    <Screen
      header="large"
      largeTitle
      title={lesson.title}
      footer={
        done ? (
          <View style={{ gap: 12 }}>
            <GhostButton title="Back to course" onPress={() => router.replace(`/courses/${slug}`)} />
            {nextLesson ? (
              <PrimaryButton title={`Next: ${nextLesson.title}`} onPress={goNext} />
            ) : null}
          </View>
        ) : (
          <PrimaryButton title="Mark complete" onPress={onMarkComplete} />
        )
      }
    >
      <Text variant="overline" tone="tertiary">
        {`${lesson.module.toUpperCase()} · LESSON ${lessonIndex} OF ${course.lessons.length}`}
      </Text>
      <Text variant="title1">{lesson.title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="time-outline" size={16} color={colors.textTertiary as string} />
        <Text variant="footnote" tone="secondary">
          {formatDuration(lesson.minutes)} read
        </Text>
      </View>
      <View style={{ gap: 16, maxWidth: layout.readingMaxWidth, alignSelf: 'center', width: '100%' }}>
        {paragraphs.map((p, i) => (
          <Text key={i} variant="reading">
            {p}
          </Text>
        ))}
      </View>
      <GlassSurface tint="accent" radius="lg" padding={16}>
        <Text variant="overline" tone="accent">
          TRY THIS
        </Text>
        <Text variant="title3" style={{ marginTop: 8 }}>
          {lesson.body}
        </Text>
      </GlassSurface>
    </Screen>
  );
}