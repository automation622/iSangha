import { useRef, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Divider, GhostButton, PrimaryButton, Text, TextField } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { SocialButtons } from '../../components/onboarding/SocialButtons';
import { contactError, isValidContact } from '../../components/onboarding/contactValidation';
import { LogoMark } from '../../components/brand/LogoMark';
import { useApp } from '../../lib/AppContext';

export default function LoginScreen() {
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const [contact, setContact] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const navigateTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const err = touched ? contactError(contact) : undefined;

  const afterAuth = () => {
    completeOnboarding();
    router.replace('/onboarding/guidelines');
  };

  const continueToVerify = () => {
    if (!isValidContact(contact)) {
      setTouched(true);
      setShakeKey((k) => k + 1);
      return;
    }
    setLoading(true);
    if (navigateTimer.current) clearTimeout(navigateTimer.current);
    navigateTimer.current = setTimeout(() => {
      setLoading(false);
      router.push({
        pathname: '/onboarding/verify',
        params: { contact: contact.trim(), mode: 'login' },
      });
    }, 220);
  };

  return (
    <OnboardingLayout
      back
      title="Welcome back"
      subtitle="Sign in to continue your practice."
      art={<LogoMark variant="glass" size={48} />}
      footer={
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 4 }}>
            <Text variant="body">New to iSangha?</Text>
            <GhostButton
              title="Create an account"
              size="sm"
              onPress={() => router.push('/onboarding/signup')}
            />
          </View>
          <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
            By continuing, you agree to our Terms and Privacy Policy.
          </Text>
        </View>
      }
    >
      <TextField
        label="Email or phone"
        placeholder="you@example.com"
        autoComplete="username"
        keyboardType="email-address"
        autoCapitalize="none"
        returnKeyType="go"
        value={contact}
        onChangeText={setContact}
        onBlur={() => setTouched(true)}
        onSubmitEditing={continueToVerify}
        error={err}
        shakeKey={shakeKey}
      />
      <PrimaryButton
        title="Continue"
        size="lg"
        fullWidth
        disabled={loading}
        loading={loading}
        onPress={continueToVerify}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 }}>
        <Divider style={{ flex: 1 }} />
        <Text variant="footnote" tone="tertiary">
          or
        </Text>
        <Divider style={{ flex: 1 }} />
      </View>
      <SocialButtons onSuccess={afterAuth} />
    </OnboardingLayout>
  );
}