import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { ContentCard } from '../../components/ContentCard';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { ProgressRing } from '../../components/motion/ProgressRing';
import { AnimatedPressable } from '../../components/motion/AnimatedPressable';
import { useApp } from '../../lib/AppContext';

export default function CoursesList() {
  const { courses, courseProgress } = useApp();
  const router = useRouter();

  return (
    <Screen title="Courses" subtitle="Learn at your pace">
      {courses.map((c, i) => (
        <StaggeredFadeIn key={c.id} index={i}>
          <AnimatedPressable onPress={() => router.push(`/courses/${c.slug}`)}>
            <ContentCard
              sharedTag={`course-${c.slug}`}
              title={c.title}
              subtitle={c.summary}
              meta={`${c.lessons.length} lessons`}
              right={<ProgressRing progress={courseProgress(c.id)} size={44} />}
            />
          </AnimatedPressable>
        </StaggeredFadeIn>
      ))}
    </Screen>
  );
}