import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import type { IconName } from '@isangha/ui';

type Step = { label: string; icon: IconName; done?: boolean; active?: boolean };

export function VerificationSteps({ status }: { status: 'not_started' | 'pending' | 'verified' }) {
  const { colors, radius } = useTheme();
  const steps: Step[] = [
    { label: 'Add a photo of your ID', icon: 'id-card-outline', done: status !== 'not_started' },
    { label: 'Take a quick selfie', icon: 'camera-outline', done: status !== 'not_started' },
    {
      label: "We confirm it's you",
      icon: 'shield-checkmark-outline',
      done: status === 'verified',
      active: status === 'pending',
    },
  ];

  return (
    <View style={{ gap: 16 }}>
      {steps.map((step, i) => (
        <View key={step.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.md,
              backgroundColor: step.done ? (colors.successSoft as string) : (colors.accentSoft as string),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {step.active ? (
              <ActivityIndicator color={colors.accent as string} />
            ) : step.done ? (
              <Ionicons name="checkmark" size={20} color={colors.success as string} />
            ) : (
              <Ionicons name={step.icon} size={20} color={colors.accent as string} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">
              {i + 1}. {step.label}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}