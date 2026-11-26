import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from 'react-native';
import { PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ContentCard } from '../../components/ContentCard';
import { useApp } from '../../lib/AppContext';

export default function CourseDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { courses, completedLessons } = useApp();
  const course = courses.find((c) => c.slug === slug);

  if (!course) return <Screen title="Course"><Text>Not found</Text></Screen>;

  const next = course.lessons.find((l) => !completedLessons.has(l.id)) ?? course.lessons[0];

  return (
    <Screen title={course.title}>
      {course.lessons.map((lesson) => (
        <ContentCard
          key={lesson.id}
          title={lesson.title}
          subtitle={lesson.module}
          meta={completedLessons.has(lesson.id) ? 'Done' : lesson.contentType}
        />
      ))}
      <PrimaryButton
        title="Open lesson"
        onPress={() => router.push(`/courses/lesson?lessonId=${next.id}&slug=${slug}`)}
      />
    </Screen>
  );
}