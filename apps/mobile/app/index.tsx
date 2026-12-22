import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppBackground, Text } from '@isangha/ui';
import { LogoMark } from '../components/brand/LogoMark';
import { useApp } from '../lib/AppContext';
import { useTheme } from '../lib/theme';

export default function Index() {
  const { hydrated, onboardingDone, soulSyncBlocked } = useApp();
  const { colors } = useTheme();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <AppBackground variant="immersive" />
        <LogoMark size={64} variant="onDark" />
        {slow ? (
          <Text variant="footnote" tone="immersiveSecondary" style={{ marginTop: 16 }}>
            One quiet moment while we get ready…
          </Text>
        ) : null}
      </View>
    );
  }

  // Keep immersive shell under Redirect so web fades never flash white.
  const href = !onboardingDone
    ? '/onboarding/splash'
    : soulSyncBlocked
      ? '/soul-sync'
      : '/(tabs)/rooms';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg as string }}>
      <AppBackground variant="immersive" />
      <Redirect href={href} />
    </View>
  );
}