import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { EmptyState } from '../components/ui/EmptyState';

export default function NotFound() {
  const router = useRouter();
  return (
    <Screen title="Not found" header="compact" back showSos>
      <EmptyState
        illustration="notFound"
        title="We couldn't find that page"
        body="The link may be old, or the page has moved."
        actionLabel="Go to Home"
        onAction={() => router.replace('/(tabs)/rooms')}
      />
    </Screen>
  );
}