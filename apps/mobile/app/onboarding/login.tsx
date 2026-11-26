import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, SecondaryButton, TextField, colors, spacing } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';

export default function LoginScreen() {
  const router = useRouter();
  const { completeOnboarding } = useApp();

  const finish = () => {
    completeOnboarding();
    router.replace('/soul-sync');
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.heading}>Signup / Login</Text>
      <TextField label="Email or Phone number" placeholder="you@example.com" />
      <PrimaryButton title="Continue" onPress={finish} style={styles.btn} />
      <Text style={styles.or}>Or continue with</Text>
      <SecondaryButton title="Continue with Google" onPress={finish} style={styles.social} />
      <SecondaryButton title="Continue with Apple" onPress={finish} style={styles.social} />
      <Text style={styles.legal}>
        By continuing, you agree to iSangha Terms of Service and Privacy Policy.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.md,
    justifyContent: 'center',
  },
  heading: {
    fontFamily: 'Barlow_700Bold',
    fontSize: 28,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  btn: { marginTop: spacing.sm },
  or: {
    textAlign: 'center',
    fontFamily: 'Barlow_400Regular',
    color: colors.textSecondary,
    marginVertical: spacing.sm,
  },
  social: { width: '100%' },
  legal: {
    fontFamily: 'Barlow_400Regular',
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});