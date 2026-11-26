import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { BlockerCard, Chip, PrimaryButton, colors, fontSize, spacing } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function RoomsHome() {
  const router = useRouter();
  const { rooms, joinRoom, pendingFeedbackSession, soulSyncBlocked } = useApp();

  return (
    <Screen title="Sangha Rooms" showTabs>
      {soulSyncBlocked ? (
        <BlockerCard
          title="Soul Sync required"
          body="Update matching preferences before joining rooms."
          actionLabel="Open Soul Sync"
          onAction={() => router.push('/soul-sync')}
        />
      ) : null}
      {pendingFeedbackSession ? (
        <BlockerCard
          title="Karma feedback pending"
          body="Rate every participant from your last room before joining another."
          actionLabel="Rate now"
          onAction={() => router.push('/karma/feedback')}
        />
      ) : null}
      <View style={styles.chips}>
        {['All', 'Anxiety', 'Stress', 'Grief'].map((c, i) => (
          <Chip key={c} label={c} selected={i === 0} />
        ))}
      </View>
      <Text style={styles.section}>Sangha Live Rooms</Text>
      {rooms
        .filter((r) => r.isLive)
        .map((room) => (
          <Pressable
            key={room.id}
            style={styles.card}
            onPress={() => {
              const res = joinRoom(room.id);
              if (!res.ok && res.reason === 'karma')
                router.push('/karma/feedback');
              else if (!res.ok) router.push('/soul-sync');
              else router.push(`/rooms/${room.id}`);
            }}
          >
            <Text style={styles.live}>LIVE</Text>
            <Text style={styles.cardTitle}>{room.title}</Text>
            <Text style={styles.meta}>{room.category}</Text>
          </Pressable>
        ))}
      <Text style={styles.section}>Upcoming</Text>
      {rooms
        .filter((r) => !r.isLive)
        .map((room) => (
          <Pressable key={room.id} style={styles.card} onPress={() => router.push(`/rooms/${room.id}`)}>
            <Text style={styles.cardTitle}>{room.title}</Text>
            <Text style={styles.meta}>{room.scheduledAt}</Text>
          </Pressable>
        ))}
      <PrimaryButton title="Create room" onPress={() => router.push('/rooms/create')} />
      <PrimaryButton title="Search rooms" onPress={() => router.push('/rooms/search')} />
      <PrimaryButton title="My rooms" onPress={() => router.push('/rooms/my')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  section: {
    fontFamily: 'Barlow_700Bold',
    fontSize: fontSize.bodyLarge,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  live: {
    color: colors.liveBadge,
    fontFamily: 'Barlow_700Bold',
    fontSize: fontSize.caption,
  },
  cardTitle: {
    fontFamily: 'Barlow_600SemiBold',
    fontSize: fontSize.bodyLarge,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: 'Barlow_400Regular',
    fontSize: fontSize.bodySmall,
    color: colors.textSecondary,
  },
});