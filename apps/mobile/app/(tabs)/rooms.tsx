import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  GlassCard,
  IconButton,
  ListGroup,
  ListRow,
  PrimaryButton,
  SectionHeader,
  SkeletonCard,
  Text,
} from '@isangha/ui';
import { pickBestRoom } from '@isangha/shared';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/brand/LogoMark';
import { GateBanner } from '../../components/home/GateBanner';
import { RoomCard } from '../../components/rooms/RoomCard';
import { RoomFilters, matchesRoomFilter, type RoomFilterId } from '../../components/rooms/RoomFilters';
import { EmptyState } from '../../components/ui/EmptyState';
import { DemoMenuSheet } from '../../components/shell/DemoMenuSheet';
import { useToast } from '../../components/shell/Toast';
import { CURRENT_USER_ID, seedRoomHighlights } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import { roomToMatchable } from '../../lib/matching';

/**
 * Rooms list: Skeleton while `loading`, EmptyState when filtered lists are empty.
 * No separate ErrorState — Screen `refreshable` pull-to-refresh retries via AppContext.refresh.
 */
export default function RoomsHome() {
  const router = useRouter();
  const toast = useToast();
  const [filter, setFilter] = useState<RoomFilterId>('All');
  const [demoOpen, setDemoOpen] = useState(false);
  const {
    rooms,
    loading,
    getUser,
    roomReminders,
    toggleRoomReminder,
    matchForRoom,
    coreSyncAnswers,
    soulSyncBlocked,
    pendingFeedbackSession,
  } = useApp();

  const matchById = useMemo(() => {
    const map = new Map<string, { percent: number; why: string }>();
    for (const room of rooms) {
      const match = matchForRoom(room.id);
      if (match) map.set(room.id, { percent: match.percent, why: match.why });
    }
    return map;
  }, [rooms, matchForRoom]);

  const filtered = useMemo(() => {
    const list = rooms.filter((r) => {
      const livePercent = matchById.get(r.id)?.percent ?? r.matchPercent;
      return matchesRoomFilter({ ...r, matchPercent: livePercent }, filter);
    });
    if (filter === 'for-you') {
      return [...list].sort((a, b) => {
        const pa = matchById.get(a.id)?.percent ?? a.matchPercent ?? 0;
        const pb = matchById.get(b.id)?.percent ?? b.matchPercent ?? 0;
        return pb - pa;
      });
    }
    return list;
  }, [rooms, filter, matchById]);

  const live = filtered.filter((r) => r.isLive);
  const upcoming = filtered.filter((r) => !r.isLive);
  const hostingCount = rooms.filter((r) => r.hostId === CURRENT_USER_ID).length;
  const joinedCount = rooms.filter(
    (r) => r.hostId !== CURRENT_USER_ID && ((r.participantIds ?? []).includes(CURRENT_USER_ID) || roomReminders.has(r.id)),
  ).length;

  const topicLabel = filter !== 'All' && filter !== 'for-you' ? filter : 'live';

  const findMyRoom = () => {
    if (soulSyncBlocked) {
      router.push('/soul-sync');
      return;
    }
    if (pendingFeedbackSession) {
      router.push('/karma/feedback');
      return;
    }
    const best = pickBestRoom(
      coreSyncAnswers,
      rooms.map(roomToMatchable),
    );
    if (!best) {
      toast.show({ title: 'No matching room right now', tone: 'neutral' });
      return;
    }
    const room = rooms.find((r) => r.id === best.room.id);
    if (!room) {
      toast.show({ title: 'No matching room right now', tone: 'neutral' });
      return;
    }
    if (room.isLive) {
      router.push(`/rooms/waiting?roomId=${room.id}`);
    } else {
      router.push(`/rooms/${room.id}`);
    }
  };

  return (
    <>
    <Screen
      title="Rooms"
      subtitle="Small circles, live and upcoming"
      header="large"
      showTabs
      refreshable
      headerLeft={
        <LogoMark variant="glass" size={32} onLongPress={() => setDemoOpen(true)} />
      }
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

      <PrimaryButton
        title="Find my room"
        icon="sparkles-outline"
        size="lg"
        fullWidth
        onPress={findMyRoom}
        style={{ marginTop: 8 }}
      />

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
          {live.map((room) => {
            const match = matchById.get(room.id);
            return (
              <RoomCard
                key={room.id}
                room={room}
                variant="live"
                getUser={getUser}
                matchPercent={match?.percent}
                matchWhy={match?.why}
                onPress={() => router.push(`/rooms/${room.id}`)}
              />
            );
          })}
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
          {upcoming.map((room) => {
            const match = matchById.get(room.id);
            return (
              <RoomCard
                key={room.id}
                room={room}
                variant="upcoming"
                getUser={getUser}
                matchPercent={match?.percent}
                matchWhy={match?.why}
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
            );
          })}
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
    <DemoMenuSheet visible={demoOpen} onClose={() => setDemoOpen(false)} />
    </>
  );
}
