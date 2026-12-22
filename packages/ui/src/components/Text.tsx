import React from 'react';
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { useTheme } from '../theme';
import type { TextTone, TypeVariant } from '../theme/types';

const HEADER_VARIANTS = new Set<TypeVariant>(['largeTitle', 'title1', 'title2', 'title3']);

const toneColor = (colors: ReturnType<typeof useTheme>['colors'], tone: TextTone, immersive: ReturnType<typeof useTheme>['immersive']) => {
  switch (tone) {
    case 'secondary': return colors.textSecondary as string;
    case 'tertiary': return colors.textTertiary as string;
    case 'disabled': return colors.textDisabled as string;
    case 'accent': return colors.textAccent as string;
    case 'onAccent': return colors.textOnAccent as string;
    case 'inverse': return colors.textInverse as string;
    case 'success': return colors.success as string;
    case 'warning': return colors.warning as string;
    case 'danger': return colors.danger as string;
    case 'sos': return colors.sos as string;
    case 'karma': return colors.karmaPoints as string;
    case 'immersive': return immersive.text as string;
    case 'immersiveSecondary': return immersive.textSecondary as string;
    case 'immersiveTertiary': return immersive.textTertiary as string;
    default: return colors.text as string;
  }
};

export interface TextProps extends RNTextProps {
  variant?: TypeVariant;
  tone?: TextTone;
  align?: 'left' | 'center' | 'right';
  tabular?: boolean;
  uppercase?: boolean;
}

export function Text({
  variant = 'body',
  tone = 'primary',
  align,
  tabular,
  uppercase,
  style,
  accessibilityRole,
  ...rest
}: TextProps) {
  const theme = useTheme();
  const t = theme.type[variant];
  const isNumeral = variant.startsWith('numeral');
  const role = accessibilityRole ?? (HEADER_VARIANTS.has(variant) ? 'header' : undefined);
  const textStyle: TextStyle = {
    fontFamily: t.fontFamily,
    fontSize: t.fontSize,
    lineHeight: t.lineHeight,
    letterSpacing: t.letterSpacing,
    // Sentence case by default (pixel pass); uppercase only when asked.
    textTransform: uppercase ? 'uppercase' : t.textTransform,
    color: toneColor(theme.colors, tone, theme.immersive),
    textAlign: align,
    fontVariant: (tabular ?? isNumeral) ? ['tabular-nums'] : undefined,
  };
  return (
    <RNText
      accessibilityRole={role}
      maxFontSizeMultiplier={t.maxFontSizeMultiplier}
      allowFontScaling
      style={[textStyle, style]}
      {...rest}
    />
  );
}
