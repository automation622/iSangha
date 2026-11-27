import React from 'react';
import { ActivityIndicator, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { useTheme } from '../theme';
import type { IconName } from '../theme/types';

export type ButtonSize = 'sm' | 'md' | 'lg';
export interface ButtonProps extends Omit<PressableProps, 'style' | 'children' | 'onPress' | 'disabled'> {
  title: string;
  onPress?: () => void;
  size?: ButtonSize;
  icon?: IconName;
  iconRight?: IconName;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  tone?: 'accent' | 'danger' | 'neutral';
  haptic?: 'light' | 'medium' | 'none';
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

const sizes = {
  sm: { h: 36, px: 14, icon: 16, minW: 64, box: 44 },
  md: { h: 48, px: 20, icon: 20, minW: 96, box: 48 },
  lg: { h: 56, px: 24, icon: 20, minW: 120, box: 56 },
} as const;

export function ButtonBase({
  title,
  onPress,
  size = 'md',
  icon,
  iconRight,
  fullWidth,
  disabled,
  loading,
  tone = 'accent',
  haptic: hp = 'light',
  accessibilityLabel,
  style,
  variant,
}: ButtonProps & { variant: 'primary' | 'secondary' | 'ghost' }) {
  const theme = useTheme();
  const s = sizes[size];
  const colors = theme.colors;
  const labelColor =
    variant === 'primary'
      ? (colors.textOnAccent as string)
      : variant === 'ghost'
        ? tone === 'danger'
          ? (colors.danger as string)
          : tone === 'neutral'
            ? (colors.text as string)
            : (colors.textAccent as string)
        : tone === 'danger'
          ? (colors.danger as string)
          : (colors.textAccent as string);

  const inner = (
    <View
      style={{
        minHeight: s.box,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: s.px,
        minWidth: fullWidth ? undefined : s.minW,
        alignSelf: fullWidth ? 'stretch' : 'flex-start',
        flexDirection: 'row',
        gap: 8,
        borderRadius: theme.radius.pill,
        opacity: disabled ? 0.85 : 1,
        backgroundColor:
          variant === 'secondary'
            ? (colors.glassFillStrong as string)
            : variant === 'ghost'
              ? 'transparent'
              : disabled
                ? (colors.accentDisabled as string)
                : tone === 'danger'
                  ? (colors.dangerSolid as string)
                  : undefined,
        borderWidth: variant === 'secondary' ? 1 : 0,
        borderColor: tone === 'danger' ? (colors.sosBorder as string) : (colors.accentBorder as string),
        boxShadow: variant === 'primary' && !disabled ? (theme.elevation.glow as unknown as string) : undefined,
        overflow: 'hidden',
      }}
    >
      {variant === 'primary' && !disabled ? (
        <LinearGradient
          colors={[colors.accentGradientTop as string, colors.accentGradientBottom as string]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {loading ? <ActivityIndicator color={labelColor} /> : null}
      {!loading && icon ? <Ionicons name={icon} size={s.icon} color={labelColor} /> : null}
      <Text variant={size === 'sm' ? 'label' : 'bodyStrong'} tone="primary" style={{ color: labelColor }}>
        {title}
      </Text>
      {!loading && iconRight ? <Ionicons name={iconRight} size={s.icon} color={labelColor} /> : null}
    </View>
  );

  return (
    <PressableScale
      disabled={disabled || loading}
      onPress={onPress}
      haptic={hp === 'none' ? 'none' : hp}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      testID={undefined}
      style={style}
    >
      {inner}
    </PressableScale>
  );
}
