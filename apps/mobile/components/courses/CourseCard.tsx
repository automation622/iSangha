import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, GlassCard, ProgressBar, Text } from '@isangha/ui';
import type { Course } from '../../lib/content';
import { CoverArt, coverFor } from '../ui/CoverArt';
import { useTheme } from '../../lib/theme';

export interface CourseCardProps {
  course: Course;
  progress: number;
  doneLessons: number;
  totalLessons: number;
  totalMinutes: number;
  onPress: () => void;
}

export function CourseCard({
  course,
  progress,
  doneLessons,
  totalLessons,
  totalMinutes,
  onPress,
}: CourseCardProps) {
  const { colors } = useTheme();
  const cover = coverFor('course', course.slug);
  const complete = progress >= 1;

  return (
    <GlassCard onPress={onPress} padding={0} accessibilityLabel={course.title} style={{ overflow: 'hidden' }}>
      <CoverArt variant={cover.variant} motif={cover.motif} height={112} radius={0} />
      <View style={{ padding: 16, gap: 8 }}>
        <Text variant="title3">{course.title}</Text>
        <Text variant="callout" tone="secondary">
          {course.summary}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="time-outline" size={16} color={colors.textTertiary as string} />
          <Text variant="footnote" tone="tertiary">
            {totalLessons} lessons · {totalMinutes} min
          </Text>
        </View>
        {complete ? (
          <Badge tone="success" icon="checkmark" label="Sat with every lesson" />
        ) : progress > 0 ? (
          <View style={{ gap: 6 }}>
            <ProgressBar value={progress} height={6} label={`${doneLessons} of ${totalLessons} lessons`} />
            <Text variant="footnote" tone="secondary">
              {doneLessons} of {totalLessons} lessons sat with
            </Text>
          </View>
        ) : null}
      </View>
    </GlassCard>
  );
}