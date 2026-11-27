import { StyleSheet, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { useTheme } from '../../lib/theme';

export default function SignupScreen() {
  const router = useRouter();
  const { colors, fontSize, spacing } = useTheme();

  return (
    <OnboardingLayout title="Create account" subtitle="We'll send a one-time code to verify your phone (mocked).">
      <TextField label="Full name" placeholder="Your name" />
      <TextField label="Phone number" placeholder="+91 98765 43210" keyboardType="phone-pad" />
      <PrimaryButton title="Send code" onPress={() => router.push('/onboarding/verify')} style={{ marginTop: spacing.sm }} />
      <Pressable onPress={() => router.back()} style={{ minHeight: 48, justifyContent: 'center' }}>
        <Text style={{ fontFamily: 'Barlow_500Medium', color: colors.actionPrimary, textAlign: 'center', fontSize: fontSize.body }}>
          Already have an account? Sign in
        </Text>
      </Pressable>
    </OnboardingLayout>
  );
}

const styles = StyleSheet.create({});