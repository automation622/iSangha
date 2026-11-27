import { StyleSheet, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, SecondaryButton, TextField } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function LoginScreen() {
  const router = useRouter();
  const { completeOnboarding, soulSyncBlocked } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  const enterApp = () => {
    completeOnboarding();
    if (soulSyncBlocked) router.replace('/soul-sync');
    else router.replace('/(tabs)/home');
  };

  return (
    <OnboardingLayout title="Welcome back" subtitle="Sign in to continue your practice. All data is mocked on-device.">
      <TextField label="Email or phone" placeholder="you@example.com" />
      <PrimaryButton title="Continue" onPress={enterApp} style={{ marginTop: spacing.sm }} />
      <Text style={[styles.or, { color: colors.textSecondary }]}>Or continue with</Text>
      <SecondaryButton title="Continue with Google" onPress={enterApp} />
      <SecondaryButton title="Continue with Apple" onPress={enterApp} />
      <Pressable onPress={() => router.push('/onboarding/signup')} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text style={{ fontFamily: 'Barlow_600SemiBold', color: colors.actionPrimary, textAlign: 'center' }}>
          New here? Create an account
        </Text>
      </Pressable>
      <Text style={[styles.legal, { color: colors.textSecondary, fontSize: fontSize.caption }]}>
        By continuing you agree to iSangha Terms and Privacy Policy (mock links).
      </Text>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({
  or: {
    textAlign: 'center',
    fontFamily: 'Barlow_400Regular',
    marginVertical: 8,
  },
  legal: {
    fontFamily: 'Barlow_400Regular',
    textAlign: 'center',
    marginTop: 8,
  },
});