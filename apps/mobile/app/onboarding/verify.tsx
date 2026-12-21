import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GhostButton, OTPInput, PrimaryButton, Text, haptic } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { StepBar } from '../../components/onboarding/StepBar';
import { useCountdown } from '../../components/motion/useCountdown';
import { useToast } from '../../components/shell/Toast';
import { maskContact } from '../../lib/format';
import { useApp } from '../../lib/AppContext';

const RESEND_SECONDS = 30;

function formatCountdown(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function VerifyScreen() {
  const router = useRouter();
  const { contact, mode } = useLocalSearchParams<{ contact?: string; mode?: string }>();
  const contactStr = typeof contact === 'string' ? contact : '';
  const isEmail = contactStr.includes('@');
  const { completeOnboarding, setDisplayName, displayName } = useApp();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const { reset } = useCountdown(RESEND_SECONDS, setCountdown);

  const rawContact = Array.isArray(contact) ? String(contact[0] ?? '') : contactStr;
  const masked = maskContact(rawContact).replace(/[^a-zA-Z0-9@._+\-]+$/g, '');
  const subtitle = 'Enter the 6-digit code we sent you.';
  const isSignup = mode === 'signup';

  const finish = useCallback(() => {
    if (isSignup) {
      /* name already set at signup */
    } else if (!displayName?.trim()) {
      setDisplayName('Robert Fox');
    }
    completeOnboarding();
    router.replace('/onboarding/guidelines');
  }, [completeOnboarding, displayName, isSignup, router, setDisplayName]);

  const onVerify = () => {
    if (code.length < 6) return;
    if (code === '000000') {
      setError(true);
      setVerified(false);
      haptic('warning');
      return;
    }
    setError(false);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setVerified(true);
      haptic('success');
      setTimeout(() => finish(), 420);
    }, 480);
  };

  const onCodeChange = (next: string) => {
    setCode(next);
    if (error && next !== '000000') setError(false);
    if (verified) setVerified(false);
  };

  return (
    <OnboardingLayout
      back
      title={isEmail ? 'Check your inbox' : 'Check your messages'}
      subtitle={subtitle}
      footer={
        <PrimaryButton
          title="Verify"
          size="lg"
          fullWidth
          disabled={code.length < 6 || verified}
          loading={loading}
          success={verified}
          onPress={onVerify}
        />
      }
    >
      {isSignup ? <StepBar steps={['Details', 'Verify']} active={1} /> : null}
      {masked ? (
        <Text variant="callout" tone="secondary" style={{ marginBottom: 12 }}>
          {`Sent to ${masked}`}
        </Text>
      ) : null}
      <OTPInput value={code} onChange={onCodeChange} error={error} verified={verified} autoFocus />
      {error ? (
        <Text variant="footnote" tone="danger" style={{ marginTop: 8 }}>
          That code didn't work. Check it and try again.
        </Text>
      ) : null}
      <View style={{ gap: 8, marginTop: 16 }}>
        {countdown > 0 ? (
          <Text variant="footnote" tone="tertiary">
            {`Resend code in ${formatCountdown(countdown)}`}
          </Text>
        ) : (
          <GhostButton
            title="Resend code"
            size="sm"
            onPress={() => {
              reset(RESEND_SECONDS);
              setCountdown(RESEND_SECONDS);
              toast.show({ title: 'We sent a new code' });
            }}
          />
        )}
        <GhostButton title="Change email or phone" size="sm" onPress={() => router.back()} />
      </View>
    </OnboardingLayout>
  );
}
