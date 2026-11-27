import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useApp } from '../lib/AppContext';
import { useTheme } from '../lib/theme';

export default function Index() {
  const { hydrated, onboardingDone, soulSyncBlocked } = useApp();
  const { colors } = useTheme();

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.actionPrimary} size="large" />
      </View>
    );
  }

  if (!onboardingDone) return <Redirect href="/onboarding/splash" />;
  if (soulSyncBlocked) return <Redirect href="/soul-sync" />;
  return <Redirect href="/(tabs)/home" />;
}