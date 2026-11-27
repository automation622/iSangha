import { View } from 'react-native';
import { Badge, GlassCard, ProgressBar, Text } from '@isangha/ui';
import type { AchievementId } from '@isangha/shared';
import { ACHIEVEMENT_DEFINITIONS } from '@isangha/shared';
import type { IconName } from '@isangha/ui';
import { BadgeArt } from './BadgeArt';

const ACHIEVEMENT_UI: Record<
  AchievementId,
  { description: string; icon: IconName; progressUnit: string }
> = {
  first_room: { description: 'Join a room and stay until the end.', icon: 'people-outline', progressUnit: 'room' },
  streak_7: { description: 'Practice seven days in a row.', icon: 'flame-outline', progressUnit: 'days' },
  course_complete: { description: 'Finish any course.', icon: 'book-outline', progressUnit: 'course' },
  feedbacks_10: { description: 'Share complete feedback ten times.', icon: 'chatbubbles-outline', progressUnit: 'reflections' },
  practice_complete: { description: 'Finish a multi-day practice program.', icon: 'leaf-outline', progressUnit: 'program' },
};

export interface BadgeTileProps {
  id: AchievementId;
  earned: boolean;
  current: number;
  target: number;
}

export function BadgeTile({ id, earned, current, target }: BadgeTileProps) {
  const def = ACHIEVEMENT_DEFINITIONS[id];
  const ui = ACHIEVEMENT_UI[id];
  const progress = target > 0 ? current / target : 0;

  return (
    <GlassCard padding={16} style={{ flex: 1, minWidth: '46%' }}>
      <View style={{ gap: 10 }}>
        <BadgeArt icon={ui.icon} earned={earned} />
        <Text variant="headline">{def.title}</Text>
        <Text variant="footnote" tone="secondary">
          {ui.description}
        </Text>
        {earned ? (
          <Badge tone="success" icon="checkmark" label="Earned" />
        ) : (
          <View style={{ gap: 6 }}>
            <ProgressBar value={progress} height={4} label={`${id} progress`} />
            <Text variant="footnote" tone="secondary">
              {current} of {target} {ui.progressUnit}
            </Text>
          </View>
        )}
      </View>
    </GlassCard>
  );
}