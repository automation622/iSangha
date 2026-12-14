import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useTheme } from '../../lib/theme';

export type IllustrationName =
  | 'rooms'
  | 'feed'
  | 'saved'
  | 'caughtUp'
  | 'search'
  | 'error'
  | 'notFound'
  | 'verify'
  | 'achievements'
  | 'insights'
  | 'ledger'
  | 'comments'
  | 'practice'
  | 'course'
  | 'offline'
  | 'coach'
  | 'connections';

export interface IllustrationProps {
  name: IllustrationName;
  size?: number;
  tone?: 'default' | 'immersive';
}

const ICONS: Record<IllustrationName, ComponentProps<typeof Ionicons>['name']> = {
  rooms: 'people-outline',
  feed: 'chatbubbles-outline',
  saved: 'bookmark-outline',
  caughtUp: 'checkmark-circle-outline',
  search: 'search-outline',
  error: 'alert-circle-outline',
  notFound: 'compass-outline',
  verify: 'shield-checkmark-outline',
  achievements: 'trophy-outline',
  insights: 'analytics-outline',
  ledger: 'receipt-outline',
  comments: 'chatbox-ellipses-outline',
  practice: 'leaf-outline',
  course: 'book-outline',
  offline: 'cloud-offline-outline',
  coach: 'sparkles-outline',
  connections: 'heart-outline',
};

export function Illustration({ name, size = 120, tone = 'default' }: IllustrationProps) {
  const { colors, immersive, radius } = useTheme();
  const stroke = tone === 'immersive' ? (immersive.text as string) : (colors.illustrationStroke as string);
  const fill = tone === 'immersive' ? (immersive.glass as string) : (colors.illustrationFillC as string);
  const icon = ICONS[name] ?? 'ellipse-outline';
  const iconSize = Math.round(size * 0.42);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: fill,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.accentSoft as string,
      }}
    >
      <View
        style={{
          width: size * 0.62,
          height: size * 0.62,
          borderRadius: radius.xl,
          backgroundColor: colors.accentSoft as string,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={iconSize} color={stroke} />
      </View>
    </View>
  );
}
