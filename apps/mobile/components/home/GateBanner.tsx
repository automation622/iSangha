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
        title="Reflect on your last room"
        message="Share quick feedback to join your next room."
        actionLabel="Start"
        onAction={() => router.push('/karma/feedback')}
      />
    );
  }
  if (soulSyncBlocked) {
    return (
      <Banner
        tone="info"
        title="Finish Soul Sync to join rooms"
        message="A few answers help us match you safely."
        actionLabel="Continue"
        onAction={() => router.push('/soul-sync')}
      />
    );
  }
  return null;
}