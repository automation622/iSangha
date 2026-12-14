import React, { forwardRef } from 'react';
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
import { Text } from './Text';
import { useTheme } from '../theme';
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
    onChangeText,
    ...rest
  },
  ref,
) {
  const { colors, radius, space } = useTheme();
  const borderColor = error ? (colors.danger as string) : (colors.controlBorder as string);
  const len = typeof value === 'string' ? value.length : 0;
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
      <View
        style={{
          marginTop: space[2],
          minHeight: multiline ? 24 * minRows + 28 : 52,
          borderRadius: radius.md,
          borderWidth: 1.5,
          borderColor,
          backgroundColor: colors.glassFillStrong as string,
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          paddingHorizontal: 16,
          paddingVertical: multiline ? 12 : 0,
          gap: 12,
        }}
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
              // Prevent RN-web from scrolling the caret such that leading chars clip.
              ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
              fontFamily: 'Barlow_400Regular',
              fontSize: 16,
              color: colors.text as string,
            },
            style,
          ]}
          {...rest}
          // Keep the start of long typed values visible while editing.
          onFocus={(e) => {
            onFocus?.(e);
            if (Platform.OS === 'web') {
              const node = e?.nativeEvent?.target as HTMLInputElement | undefined;
              if (node && typeof node.scrollLeft === 'number') node.scrollLeft = 0;
            }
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
      </View>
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