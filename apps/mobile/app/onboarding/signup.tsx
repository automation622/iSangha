import { useEffect, useState } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Checkbox, Divider, GhostButton, PrimaryButton, Text, TextField } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { StepBar } from '../../components/onboarding/StepBar';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { SocialButtons } from '../../components/onboarding/SocialButtons';
import { contactError, isValidContact } from '../../components/onboarding/contactValidation';
import { useApp } from '../../lib/AppContext';
import { LegalFooterText } from '../../components/onboarding/LegalFooterText';
import { useTheme } from '../../lib/theme';
import { easeStandard } from '../../lib/motion';
import { cinematic } from '../../lib/cinematic';
import { LogoMark } from '../../components/brand/LogoMark';

/**
 * Continue CTA enable motion: the disabled and enabled buttons crossfade
 * (160ms, token duration.fast) while the whole pill scales 0.98 -> 1 on
 * the canonical bouncy spring, instead of the background snapping.
 */
function SignupCta({ valid, onPress }: { valid: boolean; onPress: () => void }) {
  const { motion, reduceMotion } = useTheme();
  const progress = useSharedValue(valid ? 1 : 0);
  const scale = useSharedValue(valid ? 1 : 0.98);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = valid ? 1 : 0;
      scale.value = 1;
      return;
    }
    progress.value = withTiming(valid ? 1 : 0, {
      duration: motion.duration.fast,
      easing: easeStandard,
    });
    scale.value = withSpring(valid ? 1 : 0.98, motion.spring.bouncy);
  }, [motion.duration.fast, motion.spring.bouncy, progress, reduceMotion, scale, valid]);

  const wrapStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const disabledStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));
  const enabledStyle = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <Animated.View style={wrapStyle}>
      <Animated.View style={disabledStyle} pointerEvents="none" accessibilityElementsHidden>
        <PrimaryButton title="Continue" size="lg" fullWidth disabled onPress={onPress} />
      </Animated.View>
      <Animated.View
        style={[{ position: 'absolute', left: 0, right: 0, top: 0 }, enabledStyle]}
        pointerEvents={valid ? 'auto' : 'none'}
        accessibilityElementsHidden={!valid}
      >
        <PrimaryButton title="Continue" size="lg" fullWidth disabled={!valid} onPress={onPress} />
      </Animated.View>
    </Animated.View>
  );
}

export default function SignupScreen() {
  const router = useRouter();
  const { setDisplayName, completeOnboarding } = useApp();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const err = touched ? contactError(contact) : undefined;
  const nameValid = name.trim().length >= 2;
  const contactValid = isValidContact(contact);
  const valid = nameValid && contactValid && agree;

  const afterSocial = () => {
    completeOnboarding();
    router.replace('/onboarding/guidelines');
  };

  return (
    <OnboardingLayout
      back
      heroImage={cinematic.community}
      heroHeight={272}
      heroChips={['Free to join', 'Not-for-profit', 'Many languages']}
      eyebrow="iSangha · Together in Wisdom"
      title="Create your free account"
      subtitle="Take your time — a name and a way to reach you is all we need. It's free."
      art={<LogoMark variant="onDark" size={48} />}
      footer={
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap', gap: 4 }}>
            <Text variant="body">Already have an account?</Text>
            <GhostButton title="Sign in" size="sm" onPress={() => router.push('/onboarding/login')} />
          </View>
          <LegalFooterText />
        </View>
      }
    >
      <StepBar steps={['Details', 'Verify']} active={0} />
      <View style={{ gap: 12, marginTop: 16 }}>
        <StaggeredFadeIn index={0}>
          <TextField
            floatingLabel
            valid={nameValid}
            label="Your name"
            placeholder="First name is fine"
            helperText="This is the name people will see in rooms."
            autoComplete="name"
            textContentType="name"
            value={name}
            onChangeText={setName}
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={1}>
          <TextField
            floatingLabel
            valid={contactValid}
            label="Email or phone"
            placeholder="you@example.com"
            autoComplete="email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={contact}
            onChangeText={setContact}
            onBlur={() => setTouched(true)}
            error={err}
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={2}>
          <Checkbox
            checked={agree}
            onChange={setAgree}
            label="I'll be kind, and I'll hold what's shared in rooms with care."
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={3}>
          <SignupCta
            valid={valid}
            onPress={() => {
              setDisplayName(name.trim());
              router.push({
                pathname: '/onboarding/verify',
                params: { contact: contact.trim(), mode: 'signup' },
              });
            }}
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={4}>
          <View style={{ gap: 12, marginTop: 8 }}>
            <Divider />
            <Text variant="footnote" tone="tertiary" style={{ textAlign: 'center' }}>
              or join with
            </Text>
            <SocialButtons onSuccess={afterSocial} />
          </View>
        </StaggeredFadeIn>
      </View>
    </OnboardingLayout>
  );
}
