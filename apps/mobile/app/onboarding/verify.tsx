import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GhostButton, OTPInput, PrimaryButton, Text, haptic } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { useToast } from '../../components/shell/Toast';
import { maskContact } from '../../lib/format';
import { useApp } from '../../lib/AppContext';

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
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const rawContact = Array.isArray(contact) ? String(contact[0] ?? '') : contactStr;
  const masked = maskContact(rawContact).replace(/[^a-zA-Z0-9@._+\-]+$/g, '');
  const subtitle = 'Enter the 6-digit code we sent you.';

  const finish = useCallback(() => {
    if (mode === 'signup') {
      /* name already set at signup */
    } else if (!displayName?.trim()) {
      setDisplayName('Robert Fox');
    }
    completeOnboarding();
    router.replace('/onboarding/guidelines');
  }, [completeOnboarding, displayName, mode, router, setDisplayName]);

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
      {masked ? (
        <Text variant="callout" tone="secondary">
          {`Sent to ${masked}`}
        </Text>
      ) : null}
      <OTPInput value={code} onChange={onCodeChange} error={error} verified={verified} autoFocus />
      {error ? (
        <Text variant="footnote" tone="danger">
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
              toast.show({ title: 'We sent a new code' });
              setCountdown(30);
            }}
          />
        )}
        <GhostButton title="Change email or phone" size="sm" onPress={() => router.back()} />
      </View>
    </OnboardingLayout>
  );
}