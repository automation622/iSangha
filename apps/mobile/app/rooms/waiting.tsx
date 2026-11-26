import { StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PrimaryButton, colors } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function WaitingRoom() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const router = useRouter();
  const { startMockCall } = useApp();

  return (
    <Screen title="Waiting room">
      <Text style={styles.text}>Host will admit you shortly. Mic/camera checks are mocked.</Text>
      <PrimaryButton
        title="Enter mock call (guest)"
        onPress={() => {
          startMockCall(String(roomId), false);
          router.replace(`/rooms/call?roomId=${roomId}&role=guest`);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: 'Barlow_400Regular', color: colors.textSecondary, lineHeight: 22 },
});