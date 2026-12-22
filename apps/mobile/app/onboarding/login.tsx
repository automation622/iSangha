import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Divider, GhostButton, PrimaryButton, Text, TextField } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { SocialButtons } from '../../components/onboarding/SocialButtons';
import { contactError, isValidContact } from '../../components/onboarding/contactValidation';
import { LogoMark } from '../../components/brand/LogoMark';
import { LegalFooterText } from '../../components/onboarding/LegalFooterText';
import { useApp } from '../../lib/AppContext';
import { cinematic } from '../../lib/cinematic';
import { feedback } from '../../lib/feedback';

const AUTH_MS = 480;
const SUCCESS_HOLD_MS = 420;

export default function LoginScreen() {
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const [contact, setContact] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const err = touched ? contactError(contact) : undefined;

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const afterAuth = () => {
    completeOnboarding();
    router.replace('/onboarding/guidelines');
  };

  const continueToVerify = () => {
    if (loading || success) return;
    if (!isValidContact(contact)) {
      setTouched(true);
      setShakeKey((k) => k + 1);
      feedback('warning');
      return;
    }
    setLoading(true);
    timers.current.push(
      setTimeout(() => {
        setLoading(false);
        setSuccess(true);
        feedback('success');
        timers.current.push(
          setTimeout(() => {
            router.push({
              pathname: '/onboarding/verify',
              params: { contact: contact.trim(), mode: 'login' },
            });
          }, SUCCESS_HOLD_MS),
        );
      }, AUTH_MS),
    );
  };

  return (
    <OnboardingLayout
      back
      heroImage={cinematic.heroDawn}
      heroHeight={300}
      heroChips={['Small, kind rooms', 'Come as you are']}
      title="Welcome back"
      subtitle="We're glad you're back. Sign in when you're ready."
      art={
        <StaggeredFadeIn index={0} delayMs={0}>
          <LogoMark variant="onDark" size={56} />
        </StaggeredFadeIn>
      }
      footer={
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap', gap: 4 }}>
            <Text variant="body">New here?</Text>
            <GhostButton
              testID="login-create-account"
              title="Create your free account"
              size="sm"
              onPress={() => router.push('/onboarding/signup')}
            />
          </View>
          <LegalFooterText />
        </View>
      }
    >
      <View style={{ gap: 12 }}>
        <StaggeredFadeIn index={3} delayMs={120}>
          <TextField
            testID="login-contact-input"
            floatingLabel
            valid={isValidContact(contact)}
            label="Email or phone"
            placeholder="you@example.com"
            autoComplete="username"
            keyboardType="email-address"
            autoCapitalize="none"
            returnKeyType="go"
            value={contact}
            onChangeText={(value) => {
              setContact(value);
              if (success) setSuccess(false);
            }}
            onBlur={() => setTouched(true)}
            onSubmitEditing={continueToVerify}
            error={err}
            shakeKey={shakeKey}
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={4} delayMs={160}>
          <PrimaryButton
            testID="login-continue"
            title="Continue"
            size="lg"
            fullWidth
            disabled={loading || success}
            loading={loading}
            success={success}
            onPress={continueToVerify}
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={5} delayMs={200}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 }}>
            <Divider style={{ flex: 1 }} />
            <Text variant="footnote" tone="tertiary">
              or
            </Text>
            <Divider style={{ flex: 1 }} />
          </View>
        </StaggeredFadeIn>
        <StaggeredFadeIn index={6} delayMs={240}>
          <SocialButtons onSuccess={afterAuth} />
        </StaggeredFadeIn>
      </View>
    </OnboardingLayout>
  );
}
