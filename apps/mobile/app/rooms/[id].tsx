import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PrimaryButton, SecondaryButton, colors, spacing } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function RoomDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { rooms, joinRoom, startMockCall } = useApp();
  const room = rooms.find((r) => r.id === id);

  if (!room) {
    return (
      <Screen title="Room">
        <Text>Room not found</Text>
      </Screen>
    );
  }

  return (
    <Screen title={room.title}>
      <Text style={styles.body}>{room.category}</Text>
      {room.isLocked ? <Text style={styles.locked}>Locked — host approval required</Text> : null}
      <PrimaryButton
        title="Join waiting room"
        onPress={() => {
          const res = joinRoom(room.id);
          if (!res.ok) router.push(res.reason === 'karma' ? '/karma/feedback' : '/soul-sync');
          else router.push(`/rooms/waiting?roomId=${room.id}`);
        }}
      />
      <SecondaryButton
        title="Join as host (mock)"
        onPress={() => {
          startMockCall(room.id, true);
          router.push(`/rooms/call?roomId=${room.id}&role=host`);
        }}
      />
      <SecondaryButton title="Back" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { fontFamily: 'Barlow_400Regular', color: colors.textSecondary },
  locked: { color: colors.warning, fontFamily: 'Barlow_600SemiBold' },
});