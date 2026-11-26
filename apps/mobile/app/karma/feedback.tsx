import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  PrimaryButton,
  RatingSlider,
  colors,
  fontSize,
  spacing,
} from '@isangha/ui';
import {
  emptyKarma,
  karmaDimensionLabels,
  seedUsers,
  useApp,
  type KarmaDimension,
} from '../../lib/AppContext';
import { karmaDimensions } from '@isangha/design-tokens';
import { Screen } from '../../components/Screen';

export default function KarmaFeedback() {
  const router = useRouter();
  const {
    submitKarma,
    pendingFeedbackSession,
    karmaCompleteForSession,
    clearPendingKarma,
    finishFeedbackIfComplete,
    sessionParticipants,
    userId,
    feedbackCoachNudge,
    reflectionTips,
  } = useApp();
  const coach = useMemo(() => feedbackCoachNudge, [feedbackCoachNudge]);
  const subjects = [userId, ...sessionParticipants];
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState(emptyKarma());
  const [error, setError] = useState<string | null>(null);
  const subjectId = subjects[index];
  const subjectName =
    subjectId === 'u1' ? 'Yourself' : seedUsers.find((u) => u.id === subjectId)?.name ?? subjectId;

  const onSubmit = () => {
    const res = submitKarma(subjectId, scores);
    if (!res.ok) {
      setError('Same ratings blocked — adjust at least one dimension.');
      return;
    }
    setError(null);
    setScores(emptyKarma());
    if (index < subjects.length - 1) setIndex(index + 1);
    else if (pendingFeedbackSession && karmaCompleteForSession(pendingFeedbackSession)) {
      finishFeedbackIfComplete();
      router.replace('/(tabs)/home');
    }
  };

  return (
    <Screen title="Karma feedback">
      <Text style={styles.subtitle}>
        Rate {subjectName} on all five dimensions (0–5).
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {coach ? <Text style={styles.coach}>{coach}</Text> : null}
      {reflectionTips.length > 0 && index === subjects.length - 1 ? (
        <View style={styles.tips}>
          <Text style={styles.tipsTitle}>Growth reflections</Text>
          {reflectionTips.map((t) => (
            <Text key={t} style={styles.tipLine}>
              • {t}
            </Text>
          ))}
        </View>
      ) : null}
      {karmaDimensions.map((d: KarmaDimension) => (
        <RatingSlider
          key={d}
          label={karmaDimensionLabels[d]}
          value={scores[d]}
          onChange={(v) => setScores((s) => ({ ...s, [d]: v }))}
        />
      ))}
      <PrimaryButton
        title={index < subjects.length - 1 ? 'Next participant' : 'Submit feedback'}
        onPress={onSubmit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  subtitle: {
    fontFamily: 'Barlow_400Regular',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  error: { color: colors.error, fontFamily: 'Barlow_600SemiBold' },
  coach: { color: colors.actionPrimary, fontFamily: 'Barlow_500Medium', marginBottom: spacing.sm },
  tips: { marginTop: spacing.md, gap: 4 },
  tipsTitle: { fontFamily: 'Barlow_700Bold', color: colors.textPrimary },
  tipLine: { fontFamily: 'Barlow_400Regular', color: colors.textSecondary, lineHeight: 20 },
});