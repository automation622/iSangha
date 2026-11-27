import { View, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './Glass';
import { Text } from './Text';
import { useTheme } from '../theme';
import type { IconName } from '../theme/types';

export interface StatTileProps {
  label: string;
  value: string;
  unit?: string;
  icon?: IconName;
  tone?: 'accent' | 'karma' | 'success' | 'warning';
  caption?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function StatTile({ label, value, unit, icon, tone = 'accent', caption, onPress, accessibilityLabel }: StatTileProps) {
  const { colors, radius } = useTheme();
  const toneColor =
    tone === 'karma'
      ? (colors.karmaPoints as string)
      : tone === 'success'
        ? (colors.success as string)
        : tone === 'warning'
          ? (colors.warning as string)
          : (colors.accent as string);
  const soft =
    tone === 'karma'
      ? (colors.karmaPointsSoft as string)
      : tone === 'success'
        ? (colors.successSoft as string)
        : tone === 'warning'
          ? (colors.warningSoft as string)
          : (colors.accentSoft as string);
  return (
    <GlassCard
      compact
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? `${value} ${unit ?? ''} ${label}`}
      style={{ flex: 1, minHeight: 104 }}
    >
      <View style={{ gap: 8 }}>
        {icon ? (
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: radius.sm,
              backgroundColor: soft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={icon} size={16} color={toneColor} />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
          <Text variant="numeralM">{value}</Text>
          {unit ? (
            <Text variant="footnote" tone="secondary">
              {unit}
            </Text>
          ) : null}
        </View>
        <Text variant="footnote" tone="secondary">
          {label}
        </Text>
        {caption ? (
          <Text variant="caption" tone="tertiary">
            {caption}
          </Text>
        ) : null}
      </View>
    </GlassCard>
  );
}