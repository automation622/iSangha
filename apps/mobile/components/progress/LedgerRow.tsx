import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ListRow, Text, toneColors } from '@isangha/ui';
import type { KarmaPointReason } from '@isangha/shared';
import { useTheme } from '../../lib/theme';
import { formatClock, formatKarmaDelta } from '../../lib/format';

const REASON_META: Record<
  KarmaPointReason,
  { label: string; icon: keyof typeof Ionicons.glyphMap; tone: 'accent' | 'success' | 'karma' }
> = {
  feedback_complete: { label: 'Reflection shared', icon: 'chatbubbles-outline', tone: 'accent' },
  room_attended: { label: 'Sat with a circle', icon: 'people-outline', tone: 'accent' },
  practice_day: { label: 'A day of practice', icon: 'leaf-outline', tone: 'success' },
  lesson_complete: { label: 'A lesson sat with', icon: 'book-outline', tone: 'accent' },
  high_peer_rating: { label: 'Warmth noticed by your circle', icon: 'ribbon-outline', tone: 'karma' },
};

export interface LedgerRowProps {
  reason: KarmaPointReason;
  delta: number;
  createdAt: Date;
}

export function LedgerRow({ reason, delta, createdAt }: LedgerRowProps) {
  const { colors, radius } = useTheme();
  const meta = REASON_META[reason];
  const tc = toneColors(colors, meta.tone);
  const leading = (
    <View
      style={{
        width: 32,
        height: 32,
        borderRadius: radius.sm,
        backgroundColor: tc.soft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={meta.icon} size={18} color={tc.fg} />
    </View>
  );

  return (
    <ListRow
      leading={leading}
      title={meta.label}
      subtitle={formatClock(createdAt)}
      trailing={
        <Text variant="bodyStrong" tone="karma">
          {formatKarmaDelta(delta)}
        </Text>
      }
    />
  );
}