import { useState } from 'react';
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
      title="Create your account"
      subtitle="It takes less than a minute."
      footer={
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 4 }}>
            <Text variant="body">Already have an account?</Text>
            <GhostButton title="Sign in" size="sm" onPress={() => router.push('/onboarding/login')} />
          </View>
          <LegalFooterText />
        </View>
      }
    >
      <StepBar steps={['Details', 'Verify']} active={0} />
      <View style={{ gap: 12 }}>
        <StaggeredFadeIn index={0}>
          <TextField
            floatingLabel
            valid={nameValid}
            label="Your name"
            placeholder="First and last name"
            helperText="This is how you'll appear in rooms."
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
            label="I'll be kind and keep what's shared in rooms confidential."
          />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={3}>
          <PrimaryButton
            title="Continue"
            size="lg"
            fullWidth
            disabled={!valid}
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
              or sign up with
            </Text>
            <SocialButtons onSuccess={afterSocial} />
          </View>
        </StaggeredFadeIn>
      </View>
    </OnboardingLayout>
  );
}
