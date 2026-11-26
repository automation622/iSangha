import { Text, View } from 'react-native';
import { ACHIEVEMENT_DEFINITIONS, type AchievementId } from '@isangha/shared';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function AchievementsScreen() {
  const { earnedBadges, achievementScore } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  return (
    <Screen title="Achievements">
      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading2, color: colors.actionPrimary }}>
        {achievementScore !== null ? achievementScore.toFixed(1) : '—'}
      </Text>
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, marginBottom: spacing.md }}>
        Peer rating score (7d)
      </Text>
      {(Object.entries(ACHIEVEMENT_DEFINITIONS) as [AchievementId, (typeof ACHIEVEMENT_DEFINITIONS)[AchievementId]][]).map(([id, def]) => {
        const earned = earnedBadges.includes(id);
        return (
          <View
            key={id}
            style={{
              opacity: earned ? 1 : 0.45,
              padding: spacing.md,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 16,
              backgroundColor: colors.surface,
              marginBottom: spacing.sm,
            }}
          >
            <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.textPrimary }}>{def.title}</Text>
            <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.bodySmall }}>
              {def.description}
            </Text>
          </View>
        );
      })}
    </Screen>
  );
}