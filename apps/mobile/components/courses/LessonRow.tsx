import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ListRow, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { formatDuration } from '../../lib/format';

export type LessonRowStatus = 'done' | 'next' | 'open';

export interface LessonRowProps {
  index: number;
  title: string;
  minutes: number;
  status: LessonRowStatus;
  onPress: () => void;
}

export function LessonRow({ index, title, minutes, status, onPress }: LessonRowProps) {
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
      ) : (
        <Text variant="caption" tone={status === 'next' ? 'onAccent' : 'secondary'}>
          {index}
        </Text>
      )}
    </View>
  );

  return (
    <ListRow
      leading={leading}
      title={title}
      subtitle={`Reading · ${formatDuration(minutes)}`}
      onPress={onPress}
    />
  );
}