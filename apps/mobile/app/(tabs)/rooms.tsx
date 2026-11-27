import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { BlockerCard, Chip, PrimaryButton, fontSize, spacing } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { CardArtHeader } from '../../components/brand/CardArtHeader';
import { roomArtKey } from '../../lib/categoryArt';
import { EmptyState } from '../../components/ui/EmptyState';

const FILTERS = ['All', 'Anxiety', 'Stress', 'Grief'] as const;

export default function RoomsHome() {
  const router = useRouter();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const { rooms, joinRoom, pendingFeedbackSession, soulSyncBlocked } = useApp();
  const { colors } = useTheme();

  const filtered = rooms.filter((r) => filter === 'All' || r.category === filter);

  return (
    <Screen title="Rooms" subtitle="Live circles & upcoming sits" showTabs>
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
          actionLabel="View pending list"
          onAction={() => router.push('/karma/pending')}
        />
      ) : null}
      <View style={styles.chips}>
        {FILTERS.map((c) => (
          <Chip key={c} label={c} selected={filter === c} onPress={() => setFilter(c)} />
        ))}
      </View>
      <Text style={[styles.section, { color: colors.textPrimary }]}>Sangha Live Rooms</Text>
      {filtered.filter((r) => r.isLive).length === 0 ? (
        <EmptyState
          title="No live rooms"
          body={filter === 'All' ? 'Check upcoming sits or create your own circle.' : `No live ${filter.toLowerCase()} rooms right now.`}
          actionLabel="Create room"
          onAction={() => router.push('/rooms/create')}
        />
      ) : null}
      {filtered
        .filter((r) => r.isLive)
        .map((room) => (
          <Pressable
            key={room.id}
            style={[styles.cardWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => {
              const res = joinRoom(room.id);
              if (!res.ok && res.reason === 'karma')
                router.push('/karma/feedback');
              else if (!res.ok) router.push('/soul-sync');
              else router.push(`/rooms/${room.id}`);
            }}
          >
            <CardArtHeader variant={roomArtKey(room.category)} label="Live now" height={64} />
            <View style={styles.cardBody}>
              <Text style={[styles.live, { color: colors.liveBadge }]}>LIVE</Text>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{room.title}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>{room.category}</Text>
            </View>
          </Pressable>
        ))}
      <Text style={[styles.section, { color: colors.textPrimary }]}>Upcoming</Text>
      {filtered
        .filter((r) => !r.isLive)
        .map((room) => (
          <Pressable
            key={room.id}
            style={[styles.cardWrap, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => router.push(`/rooms/${room.id}`)}
          >
            <CardArtHeader variant={roomArtKey(room.category)} label={room.category} height={56} />
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>{room.title}</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>{room.scheduledAt}</Text>
            </View>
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
    marginTop: spacing.sm,
  },
  cardWrap: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 4,
  },
  cardBody: { padding: spacing.md, gap: 6 },
  live: {
    fontFamily: 'Barlow_700Bold',
    fontSize: fontSize.caption,
  },
  cardTitle: {
    fontFamily: 'Barlow_600SemiBold',
    fontSize: fontSize.bodyLarge,
  },
  meta: {
    fontFamily: 'Barlow_400Regular',
    fontSize: fontSize.bodySmall,
  },
});