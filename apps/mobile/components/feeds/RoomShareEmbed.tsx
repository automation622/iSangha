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
  const cover = coverFor('room', room.id);
  const schedule = formatScheduled(room);
  return (
    <GlassSurface level="strong" radius="md" padding={3}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <CoverArt variant={room.coverVariant ?? cover.variant} height={48} radius={radius.md} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="bodyStrong">{room.title}</Text>
          <Text variant="footnote" tone="tertiary">
            {schedule} · {going} of {cap} going
          </Text>
        </View>
        <SecondaryButton
          title="View"
          size="sm"
          onPress={() => router.push(`/rooms/${room.id}`)}
        />
      </View>
    </GlassSurface>
  );
}