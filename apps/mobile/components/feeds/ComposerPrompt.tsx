import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, GlassCard, Text } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';

export function ComposerPrompt() {
  const router = useRouter();
  const { displayName } = useApp();
  return (
    <GlassCard compact onPress={() => router.push('/feeds/create')} accessibilityLabel="Share what is on your heart">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={displayName} size="sm" />
        <Text variant="callout" tone="tertiary">
          Share what's on your heart…
        </Text>
      </View>
    </GlassCard>
  );
}