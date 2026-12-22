import { View } from 'react-native';
import { GlassCard, IconButton, ProgressBar, Text } from '@isangha/ui';
import type { Course } from '../../lib/content';
import { CoverArt, coverFor } from '../ui/CoverArt';
import { useTheme } from '../../lib/theme';

export interface CourseContinueCardProps {
  course: Course;
  lessonIndex: number;
  totalLessons: number;
  progressValue: number;
  onContinue: () => void;
}

export function CourseContinueCard({
  course,
  lessonIndex,
  totalLessons,
  progressValue,
  onContinue,
}: CourseContinueCardProps) {
  const cover = coverFor('course', course.slug);
  const { radius } = useTheme();

  return (
    <GlassCard tint={cover.variant} accessibilityLabel={`Continue lesson ${lessonIndex}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <CoverArt variant={cover.variant} motif={cover.motif} height={64} radius={radius.md} style={{ width: 64 }} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text variant="overline" tone="accent">
            PICK UP GENTLY
          </Text>
          <Text variant="headline">{course.title}</Text>
          <Text variant="footnote" tone="secondary">
            Lesson {lessonIndex} of {totalLessons}
          </Text>
          <ProgressBar value={progressValue} height={4} label="Course progress" />
        </View>
        <IconButton icon="play" variant="solid" size={40} accessibilityLabel="Continue course" onPress={onContinue} />
      </View>
    </GlassCard>
  );
}