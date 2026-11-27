import { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function VerifyScreen() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const { completeOnboarding, setDisplayName, soulSyncBlocked } = useApp();
  const { colors, spacing } = useTheme();

  const verify = () => {
    setDisplayName('Robert Fox');
    completeOnboarding();
    if (soulSyncBlocked) router.replace('/soul-sync');
    else router.replace('/(tabs)/home');
  };

  return (
    <OnboardingLayout title="Verify phone" subtitle="Enter 123456 for the mock OTP.">
      <TextField
        label="6-digit code"
        placeholder="123456"
        keyboardType="number-pad"
        value={code}
        onChangeText={setCode}
      />
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary }}>
        Resend code (mock) · Valid for 10 minutes
      </Text>
      <PrimaryButton
        title="Verify & continue"
        onPress={verify}
        disabled={code.length < 4}
        style={{ marginTop: spacing.md }}
      />
    </OnboardingLayout>
  );
}