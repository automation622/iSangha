import { useRouter } from 'expo-router';
import { Banner } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';

export function GateBanner() {
  const router = useRouter();
  const { pendingFeedbackSession, soulSyncBlocked } = useApp();
  if (pendingFeedbackSession) {
    return (
      <Banner
        tone="warning"
        title="Close your last circle to join"
        message="A quick reflection is required before your next room."
        actionLabel="Reflect"
        onAction={() => router.push('/karma/feedback')}
      />
    );
  }
  if (soulSyncBlocked) {
    return (
      <Banner
        tone="info"
        title="Finish Core Sync to join rooms"
        message="A few answers help us match you safely."
        actionLabel="Continue"
        onAction={() => router.push('/soul-sync')}
      />
    );
  }
  return null;
}
