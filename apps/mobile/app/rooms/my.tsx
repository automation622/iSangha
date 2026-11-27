import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function MyRooms() {
  const router = useRouter();
  const { rooms } = useApp();
  const { colors, spacing } = useTheme();
  const mine = rooms.filter((r) => r.hostId === 'u1');

  return (
    <Screen title="My rooms">
      {mine.length === 0 ? (
        <EmptyState
          title="No rooms yet"
          body="Schedule a circle and it will show up here for you to host."
          actionLabel="Create room"
          onAction={() => router.push('/rooms/create')}
        />
      ) : (
        mine.map((room) => (
          <Pressable
            key={room.id}
            onPress={() => router.push(`/rooms/${room.id}`)}
            style={[styles.card, { borderColor: colors.border, backgroundColor: colors.surface }]}
          >
            <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.textPrimary }}>{room.title}</Text>
            <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary }}>
              {room.isLive ? 'Live now' : room.scheduledAt ?? 'Scheduled'}
            </Text>
          </Pressable>
        ))
      )}
      <View style={{ marginTop: spacing.md }}>
        <Text style={styles.hint}>Joined rooms (mock) appear under Rooms tab.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
    gap: 4,
  },
  hint: { fontFamily: 'Barlow_400Regular', color: '#6b7280', fontSize: 13 },
});