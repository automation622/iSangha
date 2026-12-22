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
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Text } from './Text';
import { useTheme } from '../theme';
import { bezierEasing } from '../theme/tokens';
import type { IconName } from '../theme/types';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  hideLabel?: boolean;
  hideHelper?: boolean;
  /** Label rests inside the field, then floats up on focus or when filled. */
  floatingLabel?: boolean;
  /** Shows a spring-popped tick when the current value is valid. */
  valid?: boolean;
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
    hideHelper,
    floatingLabel,
    valid,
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
    placeholder,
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
  const focusProgress = useSharedValue(0);
  const labelProgress = useSharedValue(0);
  const labelColorProgress = useSharedValue(0);
  const validScale = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const len = typeof value === 'string' ? value.length : 0;
  const filled = len > 0;
  const floated = !!floatingLabel && (focused || filled);

  useEffect(() => {
    focusProgress.value = reduceMotion
      ? focused
        ? 1
        : 0
      : withSpring(focused ? 1 : 0, motion.spring.snappy);
  }, [focusProgress, focused, motion.spring.snappy, reduceMotion]);

  useEffect(() => {
    labelProgress.value = reduceMotion
      ? floated
        ? 1
        : 0
      : withSpring(floated ? 1 : 0, motion.spring.snappy);
  }, [floated, labelProgress, motion.spring.snappy, reduceMotion]);

  useEffect(() => {
    labelColorProgress.value = reduceMotion
      ? floated
        ? 1
        : 0
      : withTiming(floated ? 1 : 0, { duration: 160 });
  }, [floated, labelColorProgress, reduceMotion]);

  useEffect(() => {
    validScale.value = reduceMotion
      ? valid
        ? 1
        : 0
      : withSpring(valid ? 1 : 0, motion.spring.bouncy);
  }, [motion.spring.bouncy, reduceMotion, valid, validScale]);

  useEffect(() => {
    if (shakeKey == null || shakeKey === 0) return;
    if (reduceMotion) return;
    shakeX.value = withSequence(
      withTiming(-8, { duration: 55 }),
      withTiming(7, { duration: 55 }),
      withTiming(-5, { duration: 55 }),
      withTiming(3, { duration: 55 }),
      withTiming(0, { duration: 100 }),
    );
  }, [reduceMotion, shakeKey, shakeX]);

  const shellStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
    borderColor: error
      ? (colors.danger as string)
      : interpolateColor(
          focusProgress.value,
          [0, 1],
          [colors.controlBorder as string, colors.accent as string],
        ),
    shadowOpacity: interpolate(focusProgress.value, [0, 1], [0, 0.35]),
    shadowRadius: interpolate(focusProgress.value, [0, 1], [0, 12]),
  }));

  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      labelColorProgress.value,
      [0, 1],
      [colors.textTertiary as string, colors.textAccent as string],
    ),
    transform: [
      { translateY: interpolate(labelProgress.value, [0, 1], [0, -18]) },
      { scale: interpolate(labelProgress.value, [0, 1], [1, 0.8]) },
    ],
  }));

  const validStyle = useAnimatedStyle(() => ({
    opacity: validScale.value,
    transform: [{ scale: validScale.value }],
  }));

  return (
    <View style={containerStyle}>
      {!hideLabel && !floatingLabel ? (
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
            marginTop: floatingLabel ? 0 : space[2],
            minHeight: multiline ? 24 * minRows + 28 : floatingLabel ? 60 : 52,
            height: floatingLabel && !multiline ? 60 : undefined,
            borderRadius: radius.md,
            borderWidth: 1.5,
            backgroundColor: colors.glassFillStrong as string,
            flexDirection: 'row',
            alignItems: multiline ? 'flex-start' : 'center',
            paddingHorizontal: 16,
            paddingVertical: multiline ? 12 : 0,
            gap: 12,
            shadowColor: colors.accent as string,
            shadowOffset: { width: 0, height: 0 },
            elevation: 0,
          },
          shellStyle,
        ]}
      >
        {floatingLabel ? (
          <Animated.Text
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                left: leadingIcon ? 48 : 16,
                top: multiline ? 12 : 20,
                transformOrigin: 'left top',
                fontFamily: 'Barlow_400Regular',
                fontSize: 16,
              },
              labelStyle,
            ]}
          >
            {label}
          </Animated.Text>
        ) : null}
        {leadingIcon ? (
          <Ionicons name={leadingIcon} size={20} color={colors.textSecondary as string} />
        ) : null}
        <TextInput
          // @ts-expect-error RN 0.88 TextInput ref typing
          ref={ref}
          value={value}
          placeholder={floatingLabel ? (floated ? placeholder : undefined) : placeholder}
          placeholderTextColor={colors.textTertiary as string}
          style={[
            {
              flex: 1,
              minWidth: 0,
              width: '100%',
              // Input element itself is the touch target: keep it >=44pt
              // even though the shell already is (web renders it ~19-39pt
              // otherwise). Floating label needs room for the floated label.
              minHeight: multiline
                ? Math.max(44, 24 * minRows)
                : floatingLabel
                  ? 56
                  : 44,
              alignSelf: multiline ? 'stretch' : 'center',
              paddingTop: floatingLabel && !multiline ? 20 : 0,
              paddingBottom: 0,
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
          accessibilityLabel={label}
          accessibilityInvalid={!!error}
        />
        <Animated.View
          style={[{ width: 18, height: 18, alignItems: 'center', justifyContent: 'center' }, validStyle]}
          pointerEvents="none"
        >
          <Ionicons name="checkmark-circle" size={18} color={colors.success as string} />
        </Animated.View>
        {trailing}
      </Animated.View>
      {hideHelper ? null : (
      <View style={{ marginTop: 6, minHeight: 18, flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        {error ? (
          <Text variant="footnote" tone="danger" accessibilityRole="alert" accessibilityLiveRegion="polite">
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
      )}
    </View>
  );
});
