import { Redirect } from 'expo-router';
import { useApp } from '../lib/AppContext';

export default function Index() {
  const { onboardingDone, soulSyncBlocked } = useApp();
  if (!onboardingDone) return <Redirect href="/onboarding/splash" />;
  if (soulSyncBlocked) return <Redirect href="/soul-sync" />;
  return <Redirect href="/(tabs)/home" />;
}