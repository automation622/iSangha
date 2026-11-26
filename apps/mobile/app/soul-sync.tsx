import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  BlockerCard,
  Chip,
  PrimaryButton,
  colors,
  fontSize,
  spacing,
} from '@isangha/ui';
import { soulSyncQuestions } from '../lib/seed';
import { useApp } from '../lib/AppContext';
import { Screen } from '../components/Screen';

export default function SoulSyncScreen() {
  const router = useRouter();
  const { answerSoulSync, soulSyncAnswers, soulSyncPercent, soulSyncBlocked, roomMatches } = useApp();
  const [step, setStep] = useState(0);
  const q = soulSyncQuestions[step];

  return (
    <Screen title="Soul Sync" scroll>
      {soulSyncBlocked && Object.keys(soulSyncAnswers).length > 0 && step === 0 ? (
        <BlockerCard
          title="Complete Soul Sync"
          body="Answer at least 3 questions to match with aligned rooms."
          actionLabel="Continue questionnaire"
          onAction={() => setStep(0)}
        />
      ) : null}
      <View style={styles.progress}>
        <Text style={styles.progressText}>{soulSyncPercent}% matching profile</Text>
      </View>
      <Text style={styles.question}>{q.text}</Text>
      <View style={styles.chips}>
        {['Calm', 'Anxiety', 'Listen more', 'Share openly', 'Evenings'].map((opt) => (
          <Chip
            key={opt}
            label={opt}
            selected={soulSyncAnswers[q.id] === opt}
            onPress={() => answerSoulSync(q.id, opt)}
          />
        ))}
      </View>
      {!soulSyncBlocked && roomMatches.length > 0 ? (
        <View style={styles.matchBox}>
          <Text style={styles.matchTitle}>Recommended rooms</Text>
          {roomMatches.slice(0, 3).map((m) => (
            <Text key={m.roomId} style={styles.matchLine}>
              {m.title} · {m.compatibilityPercent}% — {m.explanation}
            </Text>
          ))}
        </View>
      ) : null}
      <PrimaryButton
        title={step < soulSyncQuestions.length - 1 ? 'Next' : 'Save preferences'}
        onPress={() => {
          if (step < soulSyncQuestions.length - 1) setStep(step + 1);
          else if (!soulSyncBlocked) router.replace('/(tabs)/rooms');
        }}
        disabled={!soulSyncAnswers[q.id]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: {
    backgroundColor: colors.baseBlue2,
    padding: spacing.md,
    borderRadius: 12,
  },
  progressText: {
    fontFamily: 'Barlow_600SemiBold',
    color: colors.actionPrimary,
    fontSize: fontSize.body,
  },
  question: {
    fontFamily: 'Barlow_700Bold',
    fontSize: fontSize.heading4,
    color: colors.textPrimary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  matchBox: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  matchTitle: { fontFamily: 'Barlow_700Bold', color: colors.textPrimary },
  matchLine: { fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.bodySmall },
});