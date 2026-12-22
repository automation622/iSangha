import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { GlowOrb, GhostButton, PrimaryButton, Text } from '@isangha/ui';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';
import { firstName } from '../../lib/format';
import { Screen } from '../Screen';

export interface SoulSyncDoneProps {
  displayName: string;
}

export function SoulSyncDone({ displayName }: SoulSyncDoneProps) {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Screen header="none" background="onboarding" scroll={false} showSos>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, gap: 24 }}>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <GlowOrb size={140} mode="idle" tone="accent" />
          <View style={{ position: 'absolute' }}>
            <Ionicons name="checkmark" size={40} color={colors.accent as string} />
          </View>
        </View>
        <View style={{ gap: 8, alignItems: 'center', maxWidth: 320 }}>
          <Text variant="title1" style={{ textAlign: 'center' }}>
            {`Welcome, ${firstName(displayName)}`}
          </Text>
          <Text variant="body" tone="secondary" style={{ textAlign: 'center' }}>
            We'll use your answers only to suggest circles that may fit. You can change them anytime in Account — no need to explain.
          </Text>
        </View>
        <View style={{ width: '100%', gap: 8, marginTop: 8 }}>
          <PrimaryButton
            testID="soul-sync-done-rooms"
            title="Find my circle"
            size="lg"
            fullWidth
            onPress={() => {
              feedback('bloom');
              router.replace('/(tabs)/rooms');
            }}
          />
          <GhostButton
            testID="soul-sync-done-home"
            title="Rest on Home for now"
            size="md"
            fullWidth
            onPress={() => router.replace('/(tabs)/home')}
          />
        </View>
      </View>
    </Screen>
  );
}