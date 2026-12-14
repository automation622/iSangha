import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';

export default function CoachTab() {
  const router = useRouter();

  return (
    <Screen title="Coach" subtitle="A quiet companion for your day" showTabs>
      <EmptyState
        illustration="rooms"
        title="Coach"
        body="Daily check-in and chat arrive next. For now, join a small circle when you need company."
        actionLabel="Coming in the next build"
        onAction={() => router.push('/(tabs)/rooms')}
      />
    </Screen>
  );
}
