import { View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { useTheme } from '../theme';

const sizes = { xs: 24, sm: 32, md: 40, lg: 56, xl: 88 } as const;

export type AvatarSize = keyof typeof sizes;

export interface AvatarProps {
  name: string;
  size?: AvatarSize;
  ring?: 'none' | 'host' | 'speaking';
  status?: 'none' | 'muted' | 'hand';
  variant?: 'glass' | 'immersive';
  decorative?: boolean;
  accessibilityLabel?: string;
  style?: ViewProps['style'];
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

function hash(name: string) {
  return [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
}

export function Avatar({
  name,
  size = 'md',
  ring = 'none',
  status = 'none',
  variant = 'glass',
  decorative = true,
  accessibilityLabel,
  style,
}: AvatarProps) {
  const { colors, avatarGradients, immersive, scheme } = useTheme();
  const px = sizes[size];
  const g = avatarGradients[hash(name) % avatarGradients.length];
  const ringColor =
    ring === 'speaking'
      ? (immersive.speaking as string)
      : ring === 'host'
        ? (colors.accent as string)
        : 'transparent';
  return (
    <View
      style={[
        {
          width: px + (ring !== 'none' ? 4 : 0),
          height: px + (ring !== 'none' ? 4 : 0),
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      accessible={!decorative}
      accessibilityLabel={accessibilityLabel ?? name}
    >
      <LinearGradient
        colors={[g[0], g[1]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: px,
          height: px,
          borderRadius: px / 2,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderColor:
            variant === 'immersive' ? '#0B1226' : (colors.glassChromeSolid as string),
          boxShadow: ring !== 'none' ? `0 0 0 2px ${ringColor}` : undefined,
        }}
      >
        <Text variant="label" style={{ color: '#FFFFFF', fontSize: px * 0.4, lineHeight: px * 0.45 }}>
          {initials(name)}
        </Text>
      </LinearGradient>
      {status !== 'none' ? (
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: status === 'hand' ? (scheme === 'light' ? '#FFC56B' : '#FFC56B') : '#0A0F1E',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons
            name={status === 'hand' ? 'hand-left' : 'mic-off'}
            size={10}
            color={status === 'hand' ? '#0A0F1E' : '#FFFFFF'}
          />
        </View>
      ) : null}
    </View>
  );
}

export interface AvatarStackProps {
  names: string[];
  max?: number;
  size?: 'xs' | 'sm' | 'md';
  accessibilityLabel?: string;
  style?: ViewProps['style'];
}

export function AvatarStack({ names, max = 3, size = 'sm', accessibilityLabel, style }: AvatarStackProps) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  const overlap = size === 'xs' ? -6 : size === 'sm' ? -8 : -10;
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      style={[{ flexDirection: 'row' }, style]}
    >
      {shown.map((n, i) => (
        <View key={n + i} style={{ marginLeft: i === 0 ? 0 : overlap, zIndex: shown.length - i }}>
          <Avatar name={n} size={size} decorative />
        </View>
      ))}
      {extra > 0 ? (
        <View
          style={{
            marginLeft: overlap,
            width: sizes[size],
            height: sizes[size],
            borderRadius: sizes[size] / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.08)',
          }}
        >
          <Text variant="caption" tone="secondary">
            +{extra}
          </Text>
        </View>
      ) : null}
    </View>
  );
}