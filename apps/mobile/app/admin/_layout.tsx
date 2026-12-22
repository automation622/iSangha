import { Stack } from 'expo-router';
import { Screen } from '../../components/Screen';
import { Text } from '@isangha/ui';

/** Admin is opt-in for internal builds only: EXPO_PUBLIC_ADMIN_ENABLED=1 */
export const ADMIN_ENABLED = process.env.EXPO_PUBLIC_ADMIN_ENABLED === '1';

export default function AdminLayout() {
  if (!ADMIN_ENABLED) {
    return (
      <Screen title="Admin" back>
        <Text variant="body" tone="secondary">
          Community admin is not available in this build. Moderation tools open only for authorised
          moderators once server role checks are live.
        </Text>
      </Screen>
    );
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}
