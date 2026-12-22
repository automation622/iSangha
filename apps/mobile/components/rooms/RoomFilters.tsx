import { ScrollView, View } from 'react-native';
import { Chip, type IconName } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export const ROOM_FILTERS = [
  { id: 'for-you', label: 'For you', icon: 'sparkles-outline' as IconName },
  { id: 'All', label: 'All' },
  { id: 'Anxiety', label: 'Anxiety' },
  { id: 'Stress', label: 'Stress' },
  { id: 'Grief', label: 'Grief' },
  { id: 'Loneliness', label: 'Loneliness' },
  { id: 'Burnout', label: 'Burnout' },
] as const;

export type RoomFilterId = (typeof ROOM_FILTERS)[number]['id'];

type Props = {
  value: RoomFilterId;
  onChange: (id: RoomFilterId) => void;
};

export function RoomFilters({ value, onChange }: Props) {
  const { layout } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      accessibilityLabel="Filter rooms"
      contentContainerStyle={{
        gap: 8,
        paddingRight: layout.gutter,
        marginHorizontal: -layout.gutter,
        paddingLeft: layout.gutter,
      }}
    >
      {ROOM_FILTERS.map((f) => (
        <Chip
          key={f.id}
          label={f.label}
          icon={'icon' in f ? f.icon : undefined}
          selected={value === f.id}
          variant="filter"
          role="radio"
          onPress={() => onChange(f.id)}
        />
      ))}
      <View style={{ width: 4 }} />
    </ScrollView>
  );
}

export function matchesRoomFilter(
  room: { category: string; tags?: string[]; matchPercent?: number },
  filter: RoomFilterId,
): boolean {
  if (filter === 'All') return true;
  if (filter === 'for-you') return (room.matchPercent ?? 0) >= 70;
  const topic = filter;
  if (room.category === topic) return true;
  return (room.tags ?? []).some((t) => t.toLowerCase().includes(topic.toLowerCase()));
}