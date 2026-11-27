import { View, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { useTheme } from '../theme';
import { toneColors } from '../theme/tone';
import type { Tone, IconName } from '../theme/types';

export interface BadgeProps {
  label: string;
  tone?: Tone | 'immersive';
  icon?: IconName;
  size?: 'sm' | 'md';
  solid?: boolean;
  style?: ViewProps['style'];
}

export interface LivePillProps {
  label?: string;
  elapsed?: string;
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export function Badge({ label, tone = 'neutral', icon, size = 'md', solid, style }: BadgeProps) {
  const { colors, radius, immersive } = useTheme();
  const tc =
    tone === 'immersive'
      ? { fg: immersive.text as string, soft: immersive.glassStrong as string }
      : toneColors(colors, tone);
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
          paddingHorizontal: size === 'sm' ? 8 : 10,
          borderRadius: radius.pill,
          backgroundColor: solid ? (colors.bgElevated as string) : (colors.glassFillStrong as string),
          borderWidth: solid ? 1 : 0,
          borderColor: colors.glassBorder as string,
        },
        style,
      ]}
    >
      {!solid ? (
        <View
          style={{
            ...{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
            backgroundColor: tc.soft,
            borderRadius: radius.pill,
          }}
        />
      ) : null}
      {icon ? <Ionicons name={icon} size={size === 'sm' ? 12 : 14} color={tc.fg} /> : null}
      <Text variant="caption" style={{ color: tc.fg }}>
        {label}
      </Text>
    </View>
  );
}

export function LivePill({ label = 'LIVE', elapsed, pulse = true }: LivePillProps) {
  const { colors, radius } = useTheme();
  const text = elapsed ? `${label} · ${elapsed}` : label;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: radius.pill,
        backgroundColor: colors.live as string,
      }}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: colors.liveText as string,
          opacity: pulse ? 1 : 0.8,
        }}
      />
      <Text variant="overline" style={{ color: colors.liveText as string }}>
        {text}
      </Text>
    </View>
  );
}