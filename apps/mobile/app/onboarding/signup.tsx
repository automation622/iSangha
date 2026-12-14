import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Checkbox, Divider, GhostButton, PrimaryButton, Text, TextField } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { SocialButtons } from '../../components/onboarding/SocialButtons';
import { contactError, isValidContact } from '../../components/onboarding/contactValidation';
import { useApp } from '../../lib/AppContext';

export default function SignupScreen() {
  const router = useRouter();
  const { setDisplayName, completeOnboarding, soulSyncBlocked } = useApp();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const err = touched ? contactError(contact) : undefined;

  const valid = name.trim().length >= 2 && isValidContact(contact) && agree;

  const afterSocial = () => {
    completeOnboarding();
    router.replace(soulSyncBlocked ? '/soul-sync' : '/(tabs)/rooms');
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
          <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
            By continuing, you agree to our Terms and Privacy Policy.
          </Text>
        </View>
      }
    >
      <TextField
        label="Your name"
        placeholder="First and last name"
        helperText="This is how you'll appear in rooms."
        autoComplete="name"
        textContentType="name"
        value={name}
        onChangeText={setName}
      />
      <TextField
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
      <Checkbox
        checked={agree}
        onChange={setAgree}
        label="I'll be kind and keep what's shared in rooms confidential."
      />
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
      <View style={{ gap: 12, marginTop: 8 }}>
        <Divider />
        <Text variant="footnote" tone="tertiary" style={{ textAlign: 'center' }}>
          or sign up with
        </Text>
        <SocialButtons onSuccess={afterSocial} />
      </View>
    </OnboardingLayout>
  );
}