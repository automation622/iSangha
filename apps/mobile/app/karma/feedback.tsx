import { useState } from 'react';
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
  } = useApp();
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
});