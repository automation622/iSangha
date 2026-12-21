import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LivePill, Text } from '@isangha/ui';
import { SosButton } from '../SosButton';
import { useTheme } from '../../lib/theme';

type Props = {
  title: string;
  elapsed: string;
  participantCount: number;
  sessionId?: string | null;
  connectionLabel?: string;
};

/** One clear glass bar: room, time, people. Nothing else competing. */
export function CallTopBar({ title, elapsed, participantCount, sessionId, connectionLabel }: Props) {
  const insets = useSafeAreaInsets();
  const { immersive } = useTheme();
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, zIndex: 4 }}
    >
      <View style={{ borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)' }}>
        <BlurView intensity={32} tint="dark" style={{ backgroundColor: 'rgba(10,15,30,0.66)' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="headline" numberOfLines={1} style={{ color: immersive.text as string }}>
                {title}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <LivePill size="sm" elapsed={elapsed} />
                <Ionicons name="people-outline" size={14} color={immersive.textSecondary as string} />
                <Text variant="caption" style={{ color: immersive.textSecondary as string }}>
                  {participantCount} in circle
                </Text>
                {connectionLabel ? (
                  <Text variant="caption" style={{ color: immersive.textSecondary as string }}>
                    · {connectionLabel}
                  </Text>
                ) : null}
              </View>
            </View>
            <SosButton variant="immersive" sessionId={sessionId ?? undefined} />
          </View>
        </BlurView>
      </View>
    </View>
  );
}
