import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  GlassSurface,
  SecondaryButton,
  Text,
} from '@isangha/ui';
import { CoverArt } from '../ui/CoverArt';
import { useApp } from '../../lib/AppContext';
import { formatScheduled } from '../../lib/format';
import { coverFor } from '../ui/CoverArt';
import { useTheme } from '../../lib/theme';

export function RoomShareEmbed({ roomId }: { roomId: string }) {
  const router = useRouter();
  const { getRoom } = useApp();
  const { radius } = useTheme();
  const room = getRoom(roomId);
  if (!room) {
    return (
      <Text variant="footnote" tone="tertiary">
        This room is no longer available
      </Text>
    );
  }
  const going = room.participantIds?.length ?? 0;
  const cap = room.capacity ?? 5;
  const seatsOpen = Math.max(cap - going, 0);
  const cover = coverFor('room', room.id);
  const schedule = formatScheduled(room);
  return (
    <GlassSurface level="strong" radius="md" padding={3}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <CoverArt variant={room.coverVariant ?? cover.variant} height={48} radius={radius.md} style={{ width: 48, flexShrink: 0 }} />
        <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
          <Text variant="bodyStrong">{room.title}</Text>
          <Text variant="footnote" tone="tertiary">
            {schedule} · {seatsOpen > 0 ? `${seatsOpen} seat${seatsOpen === 1 ? '' : 's'} still open` : 'this circle is full for now'}
          </Text>
        </View>
        <SecondaryButton
          title="See circle"
          size="sm"
          onPress={() => router.push(`/rooms/${room.id}`)}
        />
      </View>
    </GlassSurface>
  );
}