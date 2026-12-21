import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Divider, GhostButton, PrimaryButton, Text, TextField, haptic } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { SocialButtons } from '../../components/onboarding/SocialButtons';
import { contactError, isValidContact } from '../../components/onboarding/contactValidation';
import { LogoMark } from '../../components/brand/LogoMark';
import { LegalFooterText } from '../../components/onboarding/LegalFooterText';
import { useApp } from '../../lib/AppContext';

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
      haptic('warning');
      return;
    }
    setLoading(true);
    timers.current.push(
      setTimeout(() => {
        setLoading(false);
        setSuccess(true);
        haptic('success');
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
      title="Welcome back"
      subtitle="Sign in to continue your practice."
      art={
        <StaggeredFadeIn index={0}>
          <LogoMark variant="glass" size={48} />
        </StaggeredFadeIn>
      }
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
          <LegalFooterText />
        </View>
      }
    >
      <View style={{ gap: 12 }}>
        <StaggeredFadeIn index={1}>
          <TextField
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
        <StaggeredFadeIn index={2}>
          <PrimaryButton
            title="Continue"
            size="lg"
            fullWidth
            disabled={loading || success}
            loading={loading}
            success={success}
            onPress={continueToVerify}
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={3}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 4 }}>
            <Divider style={{ flex: 1 }} />
            <Text variant="footnote" tone="tertiary">
              or
            </Text>
            <Divider style={{ flex: 1 }} />
          </View>
        </StaggeredFadeIn>
        <StaggeredFadeIn index={4}>
          <SocialButtons onSuccess={afterAuth} />
        </StaggeredFadeIn>
      </View>
    </OnboardingLayout>
  );
}
