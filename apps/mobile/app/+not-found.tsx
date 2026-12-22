import { useRouter } from 'expo-router';
import { Screen } from '../components/Screen';
import { EmptyState } from '../components/ui/EmptyState';

export default function NotFound() {
  const router = useRouter();
  return (
    <Screen title="Not found" header="compact" back showSos>
      <EmptyState
        illustration="notFound"
        title="We couldn't find that page — sorry"
        body="The link may be old, or the page has moved. You are still welcome here."
        actionLabel="Back to your circles"
        onAction={() => router.replace('/(tabs)/rooms')}
      />
    </Screen>
  );
}