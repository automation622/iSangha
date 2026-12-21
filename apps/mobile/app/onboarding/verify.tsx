import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { GhostButton, OTPInput, PrimaryButton, Text, haptic } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { StepBar } from '../../components/onboarding/StepBar';
import { useCountdown } from '../../components/motion/useCountdown';
import { useToast } from '../../components/shell/Toast';
import { maskContact } from '../../lib/format';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { cinematic } from '../../lib/cinematic';
import { LogoMark } from '../../components/brand/LogoMark';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';

const RESEND_SECONDS = 30;
/** Hold on the verified state so the OTP check draw + halo finish (520ms)
 *  before navigating away. */
const SUCCESS_HOLD_MS = 520;
const VERIFY_MS = 480;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const RING_SIZE = 16;
const RING_STROKE = 2;
const RING_R = (RING_SIZE - RING_STROKE) / 2;
const RING_C = 2 * Math.PI * RING_R;

/**
 * Isolated resend countdown: owns the ticking state so the once-per-second
 * re-render touches only this label + ring, not the OTP screen. The 16px
 * ring is driven directly by the seconds shared value on the UI thread.
 */
function ResendCountdown({ onResend }: { onResend: () => void }) {
  const { colors } = useTheme();
  const [countdown, setCountdown] = useState(RESEND_SECONDS);
  const { seconds, reset } = useCountdown(RESEND_SECONDS, setCountdown);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_C * (1 - Math.max(0, Math.min(1, seconds.value / RESEND_SECONDS))),
  }));

  if (countdown <= 0) {
    return (
      <GhostButton
        title="Resend code"
        size="sm"
        onPress={() => {
          reset(RESEND_SECONDS);
          setCountdown(RESEND_SECONDS);
          onResend();
        }}
      />
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Svg
        width={RING_SIZE}
        height={RING_SIZE}
        style={{ transform: [{ rotate: '-90deg' }] }}
        accessibilityElementsHidden
      >
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_R}
          stroke={colors.controlTrack as string}
          strokeWidth={RING_STROKE}
          fill="none"
        />
        <AnimatedCircle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_R}
          stroke={colors.accent as string}
          strokeWidth={RING_STROKE}
          fill="none"
          strokeDasharray={`${RING_C} ${RING_C}`}
          strokeLinecap="round"
          animatedProps={ringProps}
        />
      </Svg>
      <Text variant="footnote" tone="tertiary">
        {`Resend code in ${formatCountdown(countdown)}`}
      </Text>
    </View>
  );
}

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
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const rawContact = Array.isArray(contact) ? String(contact[0] ?? '') : contactStr;
  const masked = maskContact(rawContact).replace(/[^a-zA-Z0-9@._+\-]+$/g, '');
  const subtitle = 'Enter the 6-digit code we sent you.';
  const isSignup = mode === 'signup';

  const finish = useCallback(() => {
    if (isSignup) {
      /* name already set at signup */
    } else if (!displayName?.trim()) {
      setDisplayName('Arjun Mehta');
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
    timers.current.push(
      setTimeout(() => {
        setLoading(false);
        setVerified(true);
        haptic('success');
        timers.current.push(setTimeout(() => finish(), SUCCESS_HOLD_MS));
      }, VERIFY_MS),
    );
  };

  const onCodeChange = (next: string) => {
    setCode(next);
    if (error && next !== '000000') setError(false);
    if (verified) setVerified(false);
  };

  return (
    <OnboardingLayout
      back
      heroImage={cinematic.roomCircle}
      heroHeight={296}
      heroChips={['Private rooms', 'AI-monitored calls', 'Local SOS']}
      eyebrow="One last step"
      title={isEmail ? 'Check your inbox' : 'Check your messages'}
      subtitle={subtitle}
      art={<LogoMark variant="onDark" size={48} />}
      footer={
        <PrimaryButton
          title="Verify & continue"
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
      {/* Reserved height (footnote lineHeight 18 + margin) so the error
          appearing never shifts the resend row below it. */}
      <View style={{ minHeight: 26, justifyContent: 'flex-end' }}>
        {error ? (
          <Text variant="footnote" tone="danger">
            That code didn't work. Check it and try again.
          </Text>
        ) : null}
      </View>
      <View style={{ gap: 8, marginTop: 16 }}>
        <ResendCountdown onResend={() => toast.show({ title: 'We sent a new code' })} />
        <GhostButton title="Change email or phone" size="sm" onPress={() => router.back()} />
      </View>
      <StaggeredFadeIn index={3} delayMs={160}>
        <View style={{ marginTop: 20, gap: 8 }}>
          <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
            Your code keeps your rooms private. Never share it with anyone.
          </Text>
          <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
            Small rooms · AI-monitored calls · Local SOS nearby
          </Text>
        </View>
      </StaggeredFadeIn>
    </OnboardingLayout>
  );
}
