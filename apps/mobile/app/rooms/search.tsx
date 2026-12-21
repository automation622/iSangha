import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AnimatedFilterChips,
  BottomSheet,
  Chip,
  GhostButton,
  IconButton,
  ListGroup,
  PrimaryButton,
  SectionHeader,
  Text,
  TextField,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { RoomCard } from '../../components/rooms/RoomCard';
import { roomSearchMatches } from '../../components/rooms/roomHelpers';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';

const POPULAR = ['Anxiety', 'Stress', 'Grief', 'Loneliness', 'Burnout', 'Sleep', 'Work stress'] as const;
const FILTER_TOPICS = ['Live only', 'Upcoming', ...POPULAR] as const;

export default function SearchRooms() {
  const router = useRouter();
  const { rooms, getUser } = useApp();
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  const toggleFilter = (value: string) => {
    setSelectedFilters((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const filteredBySheet = useMemo(() => {
    let list = rooms;
    if (selectedFilters.has('Live only')) list = list.filter((r) => r.isLive);
    if (selectedFilters.has('Upcoming')) list = list.filter((r) => !r.isLive);
    const topics = [...selectedFilters].filter(
      (f) => f !== 'Live only' && f !== 'Upcoming',
    );
    if (topics.length > 0) {
      list = list.filter((r) =>
        topics.some(
          (t) =>
            r.title.toLowerCase().includes(t.toLowerCase()) ||
            r.category.toLowerCase().includes(t.toLowerCase()) ||
            (r.tags ?? []).some((tag) => tag.toLowerCase().includes(t.toLowerCase())),
        ),
      );
    }
    return list;
  }, [rooms, selectedFilters]);

  const live = rooms.filter((r) => r.isLive);
  const results = useMemo(() => {
    if (!debounced.trim()) return filteredBySheet;
    return filteredBySheet.filter((r) => roomSearchMatches(r, debounced, getUser));
  }, [debounced, filteredBySheet, getUser]);

  return (
    <>
      <Screen entrance title="Search" header="compact" back>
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
            <View style={{ flexDirection: 'row', gap: 2 }}>
              <IconButton
                icon="options-outline"
                size={32}
                variant="ghost"
                accessibilityLabel="Room filters"
                onPress={() => setFilterOpen(true)}
              />
              {query ? (
                <IconButton
                  icon="close"
                  size={32}
                  variant="ghost"
                  accessibilityLabel="Clear search"
                  onPress={() => setQuery('')}
                />
              ) : null}
            </View>
          }
        />

        {selectedFilters.size > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            {[...selectedFilters].map((f) => (
              <Chip key={f} label={f} variant="filter" selected onPress={() => toggleFilter(f)} />
            ))}
          </View>
        ) : null}

        {!debounced.trim() && selectedFilters.size === 0 ? (
          <>
            <SectionHeader title="Topics people sit with" first />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {POPULAR.map((topic) => (
                <Chip key={topic} label={topic} variant="filter" onPress={() => setQuery(topic)} />
              ))}
            </View>
            <SectionHeader title="Live now" />
            <ListGroup>
              {live.map((room, index) => (
                <RoomCard
                  key={room.id}
                  index={index}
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
            title={debounced.trim() ? `No circle for "${debounced}" just now` : 'No circle fits those filters just now'}
            body="Try another word, or host a small circle on this topic if you would like."
            actionLabel="Create a room"
            onAction={() =>
              router.push(`/rooms/create?title=${encodeURIComponent(debounced || 'New room')}`)
            }
          />
        ) : (
          <>
            <Text variant="footnote" tone="secondary">
              {results.length} {results.length === 1 ? 'circle' : 'circles'}
            </Text>
            <ListGroup>
              {results.map((room, index) => (
                <RoomCard
                  key={room.id}
                  index={index}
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

      <BottomSheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter rooms"
        subtitle="Choose any topics — we will show what fits"
        draggable
        snapPoints={[0.72, 0.45]}
        resultCount={results.length}
      >
        <AnimatedFilterChips
          options={FILTER_TOPICS}
          selected={selectedFilters}
          onToggle={toggleFilter}
        />
        <View style={{ marginTop: 20, gap: 10 }}>
          <GhostButton title="Clear filters" onPress={() => setSelectedFilters(new Set())} />
          <PrimaryButton title="Show results" fullWidth onPress={() => setFilterOpen(false)} />
        </View>
      </BottomSheet>
    </>
  );
}