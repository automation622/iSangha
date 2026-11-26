import { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { BreathingOrb } from '../../components/motion/BreathingOrb';
import { ProgressRing } from '../../components/motion/ProgressRing';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function PracticeSession() {
  const { dayId, programId } = useLocalSearchParams<{ dayId: string; programId: string }>();
  const router = useRouter();
  const { practices, completePracticeDay } = useApp();
  const { colors, spacing } = useTheme();
  const [seconds, setSeconds] = useState(0);
  const program = practices.find((p) => p.id === programId);
  const day = program?.days.find((d) => d.id === dayId);

  return (
    <Screen title="Session" showSos sosPlacement="bottom">
      <BreathingOrb />
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textPrimary, lineHeight: 22 }}>
        {day?.guidanceText}
      </Text>
      <View style={{ alignItems: 'center', marginVertical: spacing.md }}>
        <ProgressRing progress={Math.min(1, seconds / ((day?.durationMinutes ?? 10) * 6))} label="Timer" />
        <PrimaryButton title="+1 min (demo)" onPress={() => setSeconds((s) => s + 60)} style={{ marginTop: spacing.md }} />
      </View>
      <PrimaryButton
        title="Mark complete"
        onPress={() => {
          if (dayId && programId) completePracticeDay(String(dayId), String(programId));
          router.back();
        }}
      />
    </Screen>
  );
}