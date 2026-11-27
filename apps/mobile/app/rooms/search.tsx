import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, IconButton, ListGroup, SectionHeader, Text, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { RoomCard } from '../../components/rooms/RoomCard';
import { roomSearchMatches } from '../../components/rooms/roomHelpers';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';

const POPULAR = ['Anxiety', 'Stress', 'Grief', 'Loneliness', 'Burnout', 'Sleep', 'Work stress'] as const;

export default function SearchRooms() {
  const router = useRouter();
  const { rooms, getUser } = useApp();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  const live = rooms.filter((r) => r.isLive);
  const results = useMemo(() => {
    if (!debounced.trim()) return [];
    return rooms.filter((r) => roomSearchMatches(r, debounced, getUser));
  }, [rooms, debounced, getUser]);

  return (
    <Screen title="Search" header="compact" back>
      <TextField
        label="Search rooms"
        hideLabel
        value={query}
        onChangeText={setQuery}
        leadingIcon="search"
        placeholder="Rooms, topics or hosts"
        autoFocus
        returnKeyType="search"
        trailing={
          query ? (
            <IconButton
              icon="close"
              size={32}
              variant="ghost"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
            />
          ) : undefined
        }
      />

      {!debounced.trim() ? (
        <>
          <SectionHeader title="Popular topics" first />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {POPULAR.map((topic) => (
              <Chip key={topic} label={topic} variant="filter" onPress={() => setQuery(topic)} />
            ))}
          </View>
          <SectionHeader title="Live now" />
          <ListGroup>
            {live.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                variant="row"
                getUser={getUser}
                onPress={() => router.push(`/rooms/${room.id}`)}
              />
            ))}
          </ListGroup>
        </>
      ) : results.length === 0 ? (
        <EmptyState
          illustration="search"
          title={`No rooms match "${debounced}"`}
          body="Try another word, or start a room on this topic."
          actionLabel="Create a room"
          onAction={() => router.push(`/rooms/create?title=${encodeURIComponent(debounced)}`)}
        />
      ) : (
        <>
          <Text variant="footnote" tone="secondary">
            {results.length} rooms
          </Text>
          <ListGroup>
            {results.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                variant="row"
                getUser={getUser}
                onPress={() => router.push(`/rooms/${room.id}`)}
              />
            ))}
          </ListGroup>
        </>
      )}
    </Screen>
  );
}