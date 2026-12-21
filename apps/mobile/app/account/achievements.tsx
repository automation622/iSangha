import { View } from 'react-native';
import { ACHIEVEMENT_DEFINITIONS, type AchievementId } from '@isangha/shared';
import { GlassCard, ProgressRing, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { BadgeTile } from '../../components/progress/BadgeTile';
import { formatScore } from '../../lib/format';

const ORDER: AchievementId[] = [
  'first_room',
  'streak_7',
  'course_complete',
  'feedbacks_10',
  'practice_complete',
];

export default function AchievementsScreen() {
  const { earnedBadges, achievementScore, achievementProgress } = useApp();
  const earnedCount = earnedBadges.length;
  const total = Object.keys(ACHIEVEMENT_DEFINITIONS).length;

  return (
    <Screen entrance title="Gentle milestones" header="large">
      <GlassCard>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <ProgressRing value={earnedCount / total} size={72} label="Milestones along the way">
            <Text variant="numeralM">
              {earnedCount}/{total}
            </Text>
          </ProgressRing>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="title3">
              {earnedCount === 0
                ? 'Begin where you are'
                : `${earnedCount} of ${total} moments gathered`}
            </Text>
            <Text variant="footnote" tone="secondary">
              Private to you — never a score, never clout. Rest is practice too; nothing here can
              be lost by taking a day, or a season, away.
            </Text>
          </View>
        </View>
      </GlassCard>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {ORDER.map((id) => (
          <BadgeTile
            key={id}
            id={id}
            earned={earnedBadges.includes(id)}
            current={achievementProgress[id].current}
            target={achievementProgress[id].target}
          />
        ))}
      </View>
    </Screen>
  );
}