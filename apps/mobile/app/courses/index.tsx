import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { SectionHeader, SkeletonCard } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { CourseCard } from '../../components/courses/CourseCard';
import { CourseContinueCard } from '../../components/courses/CourseContinueCard';
import type { Course } from '../../lib/content';

function findContinue(
  courses: Course[],
  completed: Set<string>,
  progressFn: (id: string) => number,
): { course: Course; lesson: Course['lessons'][0]; lessonIndex: number; progress: number } | null {
  for (const course of courses) {
    const progress = progressFn(course.id);
    if (progress > 0 && progress < 1) {
      const lesson = course.lessons.find((l) => !completed.has(l.id)) ?? course.lessons[0];
      const lessonIndex = course.lessons.findIndex((l) => l.id === lesson.id) + 1;
      return { course, lesson, lessonIndex, progress };
    }
  }
  return null;
}

export default function CoursesList() {
  const router = useRouter();
  const { courses, courseProgress, completedLessons, loading } = useApp();
  const cont = findContinue(courses, completedLessons, courseProgress);

  return (
    <Screen title="Courses" subtitle="Short lessons for steadier days" header="large">
      {loading ? (
        <>
          <SkeletonCard />
          <SkeletonCard />
        </>
      ) : (
        <>
          {cont ? (
            <CourseContinueCard
              course={cont.course}
              lessonIndex={cont.lessonIndex}
              totalLessons={cont.course.lessons.length}
              progressValue={cont.progress}
              onContinue={() =>
                router.push(`/courses/lesson?slug=${cont.course.slug}&lessonId=${cont.lesson.id}`)
              }
            />
          ) : null}
          <SectionHeader title="All courses" />
          <View style={{ gap: 12 }}>
            {courses.map((c) => {
              const done = c.lessons.filter((l) => completedLessons.has(l.id)).length;
              const minutes = c.lessons.reduce((s, l) => s + l.minutes, 0);
              return (
                <CourseCard
                  key={c.id}
                  course={c}
                  progress={courseProgress(c.id)}
                  doneLessons={done}
                  totalLessons={c.lessons.length}
                  totalMinutes={minutes}
                  onPress={() => router.push(`/courses/${c.slug}`)}
                />
              );
            })}
          </View>
        </>
      )}
    </Screen>
  );
}