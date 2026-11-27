import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LivePill, Text } from '@isangha/ui';
import { SosButton } from '../SosButton';
import { useTheme } from '../../lib/theme';

type Props = {
  title: string;
  elapsed: string;
  participantCount: number;
  sessionId?: string | null;
};

export function CallTopBar({ title, elapsed, participantCount, sessionId }: Props) {
  const insets = useSafeAreaInsets();
  const { immersive } = useTheme();
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top + 8,
        left: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'flex-start',
        zIndex: 4,
      }}
    >
      <View style={{ flex: 1, gap: 4, paddingRight: 8 }}>
        <Text variant="headline" numberOfLines={1} style={{ color: immersive.text as string }}>
          {title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <LivePill size="sm" elapsed={elapsed} />
          <Ionicons name="people-outline" size={14} color={immersive.textSecondary as string} />
          <Text variant="caption" style={{ color: immersive.textSecondary as string }}>
            {participantCount}
          </Text>
        </View>
      </View>
      <SosButton variant="immersive" sessionId={sessionId ?? undefined} />
    </View>
  );
}