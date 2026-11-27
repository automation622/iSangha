import { View, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from './Glass';
import { GhostButton } from './GhostButton';
import { IconButton } from './IconButton';
import { Text } from './Text';
import { toneColors } from '../theme/tone';
import { useTheme } from '../theme';
import type { IconName, Tone } from '../theme/types';

export interface BannerProps {
  tone?: 'info' | 'success' | 'warning' | 'danger' | 'sos';
  title: string;
  message?: string;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  live?: boolean;
  style?: ViewProps['style'];
}

const defaultIcons: Record<string, IconName> = {
  info: 'information-circle-outline',
  success: 'checkmark-circle-outline',
  warning: 'time-outline',
  danger: 'alert-circle-outline',
  sos: 'heart-outline',
};

export function Banner({
  tone = 'info',
  title,
  message,
  icon,
  actionLabel,
  onAction,
  onDismiss,
  live,
  style,
}: BannerProps) {
  const { colors } = useTheme();
  const mapped: Tone = tone === 'info' ? 'accent' : tone;
  const tc = toneColors(colors, mapped);
  return (
    <GlassSurface level="strong" radius="lg" padding={4} style={style}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tc.soft,
          }}
        >
          <Ionicons name={icon ?? defaultIcons[tone]} size={18} color={tc.fg} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="headline" accessibilityRole={live ? 'alert' : undefined}>
            {title}
          </Text>
          {message ? (
            <Text variant="callout" tone="secondary">
              {message}
            </Text>
          ) : null}
          {actionLabel ? (
            <GhostButton
              title={actionLabel}
              size="sm"
              onPress={onAction}
              style={{ alignSelf: 'flex-end', marginTop: 8 }}
            />
          ) : null}
        </View>
        {onDismiss ? (
          <IconButton icon="close" accessibilityLabel="Dismiss" onPress={onDismiss} size={32} variant="ghost" />
        ) : null}
      </View>
    </GlassSurface>
  );
}