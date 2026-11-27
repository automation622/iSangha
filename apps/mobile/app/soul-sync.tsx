import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlockerCard, Chip, PrimaryButton, SecondaryButton } from '@isangha/ui';
import { soulSyncQuestions } from '../lib/seed';
import { soulSyncOptionsByQuestion } from '../lib/soulSyncOptions';
import { useApp } from '../lib/AppContext';
import { Screen } from '../components/Screen';
import { BrandGradient } from '../components/brand/BrandGradient';
import { useTheme } from '../lib/theme';

export default function SoulSyncScreen() {
  const router = useRouter();
  const { answerSoulSync, soulSyncAnswers, soulSyncPercent, soulSyncBlocked } = useApp();
  const [step, setStep] = useState(0);
  const { colors, fontSize, spacing } = useTheme();
  const q = soulSyncQuestions[step];
  const options = soulSyncOptionsByQuestion[q.id] ?? [];

  const finish = () => {
    router.replace(soulSyncBlocked ? '/(tabs)/rooms' : '/(tabs)/home');
  };

  return (
    <Screen title="Soul Sync" subtitle="Matching preferences" showTabs={false} showSos={false}>
      <BrandGradient variant="navy" style={{ borderRadius: 20, padding: spacing.md }}>
        <Text style={{ fontFamily: 'Barlow_600SemiBold', color: '#fff', fontSize: fontSize.body }}>
          {soulSyncPercent}% profile complete
        </Text>
        <View style={[styles.barTrack, { marginTop: 8 }]}>
          <View style={[styles.barFill, { width: `${soulSyncPercent}%` }]} />
        </View>
        <Text style={{ fontFamily: 'Barlow_400Regular', color: 'rgba(255,255,255,0.85)', marginTop: 8, fontSize: fontSize.bodySmall }}>
          Step {step + 1} of {soulSyncQuestions.length} · Answer 3+ to unlock rooms
        </Text>
      </BrandGradient>

      {soulSyncBlocked && step === 0 ? (
        <BlockerCard
          title="Rooms are locked"
          body="Complete at least three Soul Sync questions so we can match you safely."
          actionLabel="Keep going"
          onAction={() => setStep(0)}
        />
      ) : null}

      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading4, color: colors.textPrimary }}>
        {q.text}
      </Text>
      <View style={styles.chips}>
        {options.map((opt) => (
          <Chip
            key={opt}
            label={opt}
            selected={soulSyncAnswers[q.id] === opt}
            onPress={() => answerSoulSync(q.id, opt)}
          />
        ))}
      </View>

      <View style={styles.actions}>
        {step > 0 ? (
          <SecondaryButton title="Back" onPress={() => setStep(step - 1)} style={styles.actionBtn} />
        ) : (
          <View style={styles.actionBtn} />
        )}
        <PrimaryButton
          title={step < soulSyncQuestions.length - 1 ? 'Next' : 'Save & continue'}
          onPress={() => {
            if (step < soulSyncQuestions.length - 1) setStep(step + 1);
            else finish();
          }}
          disabled={!soulSyncAnswers[q.id]}
          style={styles.actionBtn}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 3,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  actionBtn: { flex: 1, minHeight: 48 },
});