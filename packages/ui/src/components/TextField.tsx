import React, { forwardRef, useEffect, useState } from 'react';
import {
  Platform,
  TextInput,
  View,
  type TextInputProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Text } from './Text';
import { useTheme } from '../theme';
import { bezierEasing } from '../theme/tokens';
import type { IconName } from '../theme/types';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  hideLabel?: boolean;
  helperText?: string;
  error?: string;
  optional?: boolean;
  leadingIcon?: IconName;
  trailing?: React.ReactNode;
  showCount?: boolean;
  minRows?: number;
  variant?: 'glass' | 'immersive';
  containerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<TextStyle>;
  /** Triggers a brief horizontal shake on the field shell (e.g. invalid submit). */
  shakeKey?: number;
}

export const TextField = forwardRef<TextInput | null, TextFieldProps>(function TextField(
  {
    label,
    hideLabel,
    helperText,
    error,
    optional,
    leadingIcon,
    trailing,
    showCount,
    multiline,
    minRows = 4,
    containerStyle,
    style,
    maxLength,
    value,
    onFocus,
    onBlur,
    onChangeText,
    shakeKey,
    ...rest
  },
  ref,
) {
  const { colors, radius, space, motion, reduceMotion } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderW = useSharedValue(1.5);
  const shakeX = useSharedValue(0);
  const len = typeof value === 'string' ? value.length : 0;

  useEffect(() => {
    const w = error ? 1.5 : focused ? 2 : 1.5;
    borderW.value = reduceMotion
      ? w
      : withTiming(w, { duration: motion.duration.fast, easing: bezierEasing('standard') });
  }, [borderW, error, focused, motion.duration.fast, motion.easing.standard, reduceMotion]);

  useEffect(() => {
    if (shakeKey == null || shakeKey === 0) return;
    if (reduceMotion) return;
    shakeX.value = withSequence(
      withTiming(-8, { duration: 47 }),
      withTiming(8, { duration: 47 }),
      withTiming(-5, { duration: 47 }),
      withTiming(5, { duration: 47 }),
      withTiming(0, { duration: 92 }),
    );
  }, [reduceMotion, shakeKey, shakeX]);

  const shellStyle = useAnimatedStyle(() => ({
    borderWidth: borderW.value,
    transform: [{ translateX: shakeX.value }],
  }));

  const borderColor = error
    ? (colors.danger as string)
    : focused
      ? (colors.accent as string)
      : (colors.controlBorder as string);

  return (
    <View style={containerStyle}>
      {!hideLabel ? (
        <Text variant="label">
          {label}
          {optional ? (
            <Text variant="footnote" tone="tertiary">
              {' '}
              Optional
            </Text>
          ) : null}
        </Text>
      ) : null}
      <Animated.View
        style={[
          {
            marginTop: space[2],
            minHeight: multiline ? 24 * minRows + 28 : 52,
            borderRadius: radius.md,
            borderColor,
            backgroundColor: colors.glassFillStrong as string,
            flexDirection: 'row',
            alignItems: multiline ? 'flex-start' : 'center',
            paddingHorizontal: 16,
            paddingVertical: multiline ? 12 : 0,
            gap: 12,
          },
          shellStyle,
        ]}
      >
        {leadingIcon ? (
          <Ionicons name={leadingIcon} size={20} color={colors.textSecondary as string} />
        ) : null}
        <TextInput
          // @ts-expect-error RN 0.88 TextInput ref typing
          ref={ref}
          value={value}
          placeholderTextColor={colors.textTertiary as string}
          style={[
            {
              flex: 1,
              minWidth: 0,
              width: '100%',
              ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
              fontFamily: 'Barlow_400Regular',
              fontSize: 16,
              color: colors.text as string,
            },
            style,
          ]}
          {...rest}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
            if (Platform.OS === 'web') {
              const node = e?.nativeEvent?.target as unknown as HTMLInputElement | undefined;
              if (node && typeof node.scrollLeft === 'number') node.scrollLeft = 0;
            }
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          onChangeText={(text) => {
            onChangeText?.(text);
            if (Platform.OS === 'web' && typeof document !== 'undefined') {
              requestAnimationFrame(() => {
                const el = document.activeElement as HTMLInputElement | null;
                if (el && typeof el.scrollLeft === 'number') el.scrollLeft = 0;
              });
            }
          }}
          multiline={multiline}
          maxLength={maxLength}
          accessibilityLabel={hideLabel ? label : undefined}
          accessibilityInvalid={!!error}
        />
        {trailing}
      </Animated.View>
      <View style={{ marginTop: 6, flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        {error ? (
          <Text variant="footnote" tone="danger">
            {error}
          </Text>
        ) : helperText ? (
          <Text variant="footnote" tone="secondary">
            {helperText}
          </Text>
        ) : (
          <View />
        )}
        {showCount && maxLength ? (
          <Text variant="caption" tone="tertiary">
            {len}/{maxLength}
          </Text>
        ) : null}
      </View>
    </View>
  );
});