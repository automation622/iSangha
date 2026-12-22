import { useState } from 'react';
import { View } from 'react-native';
import { SecondaryButton, Text } from '@isangha/ui';

export interface SocialButtonsProps {
  onSuccess: () => void;
}

export function SocialButtons({ onSuccess }: SocialButtonsProps) {
  const [appleLoading, setAppleLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const run = (which: 'apple' | 'google') => {
    if (which === 'apple') setAppleLoading(true);
    else setGoogleLoading(true);
    setTimeout(() => {
      setAppleLoading(false);
      setGoogleLoading(false);
      onSuccess();
    }, 600);
  };

  return (
    <View style={{ gap: 8 }}>
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <SecondaryButton
        testID="social-apple"
        title="Apple"
        icon="logo-apple"
        accessibilityLabel="Continue with Apple (preview only)"
        fullWidth
        style={{ flex: 1 }}
        loading={appleLoading}
        disabled={appleLoading || googleLoading}
        onPress={() => run('apple')}
      />
      <SecondaryButton
        testID="social-google"
        title="Google"
        icon="logo-google"
        accessibilityLabel="Continue with Google (preview only)"
        fullWidth
        style={{ flex: 1 }}
        loading={googleLoading}
        disabled={appleLoading || googleLoading}
        onPress={() => run('google')}
      />
    </View>
      <Text variant="caption" tone="tertiary" style={{ textAlign: 'center' }}>
        Preview only — Apple and Google sign-in aren't connected yet.
      </Text>
    </View>
  );
}