import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme';

type Props = PressableProps & {
  title: string;
  style?: StyleProp<ViewStyle>;
};

export function SecondaryButton({ title, style, ...rest }: Props) {
  return (
    <Pressable
      style={({ pressed }) => [styles.base, pressed && styles.pressed, style]}
      accessibilityRole="button"
      {...rest}
    >
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderColor: colors.actionPrimary,
    borderRadius: radius.md,
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.92 },
  label: {
    color: colors.actionPrimary,
    fontFamily: 'Barlow_600SemiBold',
    fontSize: fontSize.body,
    textAlign: 'center',
  },
});