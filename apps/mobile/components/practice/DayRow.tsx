import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, ListRow, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { formatDuration } from '../../lib/format';

export type DayRowStatus = 'done' | 'next' | 'later';

export interface DayRowProps {
  dayIndex: number;
  title: string;
  durationMinutes: number;
  guidance: string;
  status: DayRowStatus;
  onPress: () => void;
}

export function DayRow({ dayIndex, title, durationMinutes, guidance, status, onPress }: DayRowProps) {
  const { colors, radius } = useTheme();
  const leading = (
    <View
      style={{
        width: 32,
        height: 32,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor:
          status === 'done'
            ? (colors.successSoft as string)
            : status === 'next'
              ? (colors.accent as string)
              : (colors.controlTrack as string),
      }}
    >
      {status === 'done' ? (
        <Ionicons name="checkmark" size={16} color={colors.success as string} />
      ) : status === 'next' ? (
        <Ionicons name="play" size={14} color={colors.textOnAccent as string} />
      ) : (
        <Text variant="caption">{dayIndex}</Text>
      )}
    </View>
  );

  return (
    <ListRow
      leading={leading}
      title={title}
      subtitle={`${formatDuration(durationMinutes)} · ${guidance}`}
      trailing={
        status === 'next' ? (
          <Badge tone="accent" size="sm" label="Next sit" />
        ) : (
          'chevron'
        )
      }
      onPress={onPress}
    />
  );
}