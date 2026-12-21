import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import {
  Badge,
  GlassCard,
  ListGroup,
  PrimaryButton,
  ProgressRing,
  SecondaryButton,
  SectionHeader,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ErrorState } from '../../components/ui/EmptyState';
import { CinematicHero } from '../../components/product/Cinematic';
import { cinematicForId } from '../../lib/cinematic';
import { useApp } from '../../lib/AppContext';
import { LessonRow } from '../../components/courses/LessonRow';

export default function CourseDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { courses, completedLessons } = useApp();
  const course = courses.find((c) => c.slug === slug);

  if (!course) {
    return (
      <Screen header="large" title="Course">
        <ErrorState
          title="We couldn't find this course"
          body="It may have been removed or the link is out of date."
          actionLabel="Back to courses"
          onAction={() => router.replace('/courses')}
        />
      </Screen>
    );
  }

  const done = course.lessons.filter((l) => completedLessons.has(l.id)).length;
  const progress = done / course.lessons.length;
  const nextLesson = course.lessons.find((l) => !completedLessons.has(l.id));
  const complete = !nextLesson;
  const totalMinutes = course.lessons.reduce((s, l) => s + l.minutes, 0);
  const modules = [...new Set(course.lessons.map((l) => l.module))];

  const openLesson = (lessonId: string) => {
    router.push(`/courses/lesson?slug=${slug}&lessonId=${lessonId}`);
  };

  return (
    <Screen
      header="large"
      largeTitle
      title={course.title}
      footer={
        complete ? (
          <SecondaryButton title="Sit with it again" onPress={() => openLesson(course.lessons[0]!.id)} />
        ) : (
          <PrimaryButton
            title={
              done === 0
                ? 'Begin the first lesson'
                : `Continue: ${nextLesson?.title ?? 'Next lesson'}`
            }
            onPress={() => nextLesson && openLesson(nextLesson.id)}
          />
        )
      }
    >
      <CinematicHero
        image={cinematicForId(course.id, 'courses')}
        eyebrow="Course"
        title={course.title}
        subtitle={course.summary}
        height={288}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Badge icon="document-text-outline" label={`${course.lessons.length} lessons`} />
        <Badge icon="time-outline" label={`${totalMinutes} min`} />
      </View>
      <GlassCard>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <ProgressRing value={progress} size={48} label="Course progress" />
          <Text variant="bodyStrong">
            {done === 0
              ? 'Begin with the first lesson, whenever you are ready'
              : `${done} of ${course.lessons.length} lessons sat with — pick up where you left off, no catching up needed`}
          </Text>
        </View>
      </GlassCard>
      {modules.map((module) => (
        <View key={module} style={{ gap: 8 }}>
          <SectionHeader title={module} />
          <ListGroup>
            {course.lessons
              .filter((l) => l.module === module)
              .map((lesson, idx) => {
                const index = course.lessons.findIndex((l) => l.id === lesson.id) + 1;
                const isDone = completedLessons.has(lesson.id);
                const isNext = nextLesson?.id === lesson.id;
                const status = isDone ? 'done' : isNext ? 'next' : 'open';
                return (
                  <LessonRow
                    key={lesson.id}
                    index={index}
                    title={lesson.title}
                    minutes={lesson.minutes}
                    status={status}
                    onPress={() => openLesson(lesson.id)}
                  />
                );
              })}
          </ListGroup>
        </View>
      ))}
    </Screen>
  );
}