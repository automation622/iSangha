import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { GlassCard, IconButton, ListGroup, ListRow, SectionHeader, SkeletonCard, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { GateBanner } from '../../components/home/GateBanner';
import { RoomCard } from '../../components/rooms/RoomCard';
import { RoomFilters, matchesRoomFilter, type RoomFilterId } from '../../components/rooms/RoomFilters';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { CURRENT_USER_ID, seedRoomHighlights } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';

export default function RoomsHome() {
  const router = useRouter();
  const toast = useToast();
  const [filter, setFilter] = useState<RoomFilterId>('All');
  const { rooms, loading, getUser, roomReminders, toggleRoomReminder } = useApp();

  const filtered = useMemo(() => {
    const list = rooms.filter((r) => matchesRoomFilter(r, filter));
    if (filter === 'for-you') {
      return [...list].sort((a, b) => (b.matchPercent ?? 0) - (a.matchPercent ?? 0));
    }
    return list;
  }, [rooms, filter]);

  const live = filtered.filter((r) => r.isLive);
  const upcoming = filtered.filter((r) => !r.isLive);
  const hostingCount = rooms.filter((r) => r.hostId === CURRENT_USER_ID).length;
  const joinedCount = rooms.filter(
    (r) => r.hostId !== CURRENT_USER_ID && ((r.participantIds ?? []).includes(CURRENT_USER_ID) || roomReminders.has(r.id)),
  ).length;

  const topicLabel = filter !== 'All' && filter !== 'for-you' ? filter : 'live';

  return (
    <Screen
      title="Rooms"
      subtitle="Small circles, live and upcoming"
      header="large"
      showTabs
      refreshable
      headerRight={
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <IconButton
            icon="search"
            accessibilityLabel="Search rooms"
            variant="ghost"
            onPress={() => router.push('/rooms/search')}
          />
          <IconButton
            icon="add"
            accessibilityLabel="Create a room"
            variant="ghost"
            onPress={() => router.push('/rooms/create')}
          />
        </View>
      }
    >
      <GateBanner />

      <SectionHeader title="Room highlights" first />
      <View style={{ gap: 8 }}>
        {seedRoomHighlights.map((highlight) => (
          <GlassCard key={highlight.id} compact>
            <View style={{ gap: 4 }}>
              <Text variant="caption" tone="accent">
                {highlight.topic}
              </Text>
              <Text variant="callout">{highlight.body}</Text>
            </View>
          </GlassCard>
        ))}
      </View>

      <RoomFilters value={filter} onChange={setFilter} />

      <SectionHeader title="Live now" count={live.length} />
      {loading ? (
        <>
          <SkeletonCard height={196} />
          <SkeletonCard height={196} />
        </>
      ) : live.length === 0 ? (
        <EmptyState
          compact
          illustration="rooms"
          title={filter === 'All' ? 'No live rooms right now' : `No live ${topicLabel} rooms right now`}
          body="Check what's coming up, or start one yourself."
          actionLabel="Create a room"
          onAction={() => router.push('/rooms/create')}
        />
      ) : (
        <View style={{ gap: 12 }}>
          {live.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              variant="live"
              getUser={getUser}
              onPress={() => router.push(`/rooms/${room.id}`)}
            />
          ))}
        </View>
      )}

      <SectionHeader title="Coming up" count={upcoming.length} />
      {loading ? (
        <>
          <SkeletonCard height={120} />
          <SkeletonCard height={120} />
        </>
      ) : upcoming.length === 0 ? (
        <EmptyState
          compact
          title="Nothing scheduled yet"
          body="New rooms appear here as hosts plan them."
        />
      ) : (
        <View style={{ gap: 12 }}>
          {upcoming.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              variant="upcoming"
              getUser={getUser}
              reminderOn={roomReminders.has(room.id)}
              onToggleReminder={() => {
                const on = toggleRoomReminder(room.id);
                toast.show({
                  title: on ? "We'll remind you before it starts" : 'Reminder removed',
                  tone: 'neutral',
                });
              }}
              onPress={() => router.push(`/rooms/${room.id}`)}
            />
          ))}
        </View>
      )}

      <SectionHeader title="Your rooms" />
      <ListGroup>
        <ListRow
          title="Rooms you host"
          leading="mic-outline"
          value={String(hostingCount)}
          onPress={() => router.push('/rooms/my?tab=hosting')}
        />
        <ListRow
          title="Joined and reminders"
          leading="alarm-outline"
          value={String(joinedCount)}
          onPress={() => router.push('/rooms/my?tab=joined')}
        />
      </ListGroup>
    </Screen>
  );
}