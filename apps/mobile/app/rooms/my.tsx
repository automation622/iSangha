import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { IconButton, SecondaryButton, SegmentedControl } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { RoomCard } from '../../components/rooms/RoomCard';
import { isScheduledToday } from '../../components/rooms/roomHelpers';
import { EmptyState } from '../../components/ui/EmptyState';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';

export default function MyRooms() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const router = useRouter();
  const { rooms, getUser, roomReminders, startCall } = useApp();
  const [segment, setSegment] = useState<'hosting' | 'joined'>(tab === 'joined' ? 'joined' : 'hosting');

  const hosting = useMemo(() => rooms.filter((r) => r.hostId === CURRENT_USER_ID), [rooms]);
  const joined = useMemo(
    () =>
      rooms.filter(
        (r) =>
          r.hostId !== CURRENT_USER_ID &&
          ((r.participantIds ?? []).includes(CURRENT_USER_ID) || roomReminders.has(r.id)),
      ),
    [rooms, roomReminders],
  );

  const list = segment === 'hosting' ? hosting : joined;

  return (
    <Screen entrance
      title="My rooms"
      header="compact"
      back
      headerRight={
        <IconButton
          icon="add"
          accessibilityLabel="Create a room"
          variant="ghost"
          onPress={() => router.push('/rooms/create')}
        />
      }
    >
      <SegmentedControl
        accessibilityLabel="My rooms"
        options={[
          { value: 'hosting', label: 'Hosting', badge: hosting.length },
          { value: 'joined', label: 'Joined', badge: joined.length },
        ]}
        value={segment}
        onChange={(v) => setSegment(v as 'hosting' | 'joined')}
      />

      {list.length === 0 ? (
        <EmptyState
          illustration="rooms"
          title={segment === 'hosting' ? 'No circles hosted yet — that is okay' : 'Nothing here yet — that is okay'}
          body={
            segment === 'hosting'
              ? 'When you would like, host a small circle around something that matters to you.'
              : 'Circles you join or set reminders for will show up here. No rush.'
          }
          actionLabel={segment === 'hosting' ? 'Create a room' : 'Browse rooms'}
          onAction={() =>
            segment === 'hosting' ? router.push('/rooms/create') : router.replace('/(tabs)/rooms')
          }
        />
      ) : (
        <View style={{ gap: 12 }}>
          {list.map((room, index) => {
            const canStart =
              segment === 'hosting' && (room.isLive || isScheduledToday(room));
            return (
              <RoomCard
                key={room.id}
                index={index}
                room={room}
                variant={room.isLive ? 'live' : 'upcoming'}
                hostLabel="you"
                getUser={getUser}
                onPress={() => router.push(`/rooms/${room.id}`)}
                action={
                  canStart ? (
                    <SecondaryButton
                      title="Start"
                      icon="mic-outline"
                      size="sm"
                      onPress={() => {
                        startCall(room.id, true);
                        router.replace(`/rooms/call?roomId=${room.id}&role=host&cam=off`);
                      }}
                    />
                  ) : undefined
                }
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}