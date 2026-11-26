import React from 'react';
import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme';

type Props = PressableProps & { title: string };

export function SecondaryButton({ title, ...rest }: Props) {
  return (
    <Pressable style={styles.base} accessibilityRole="button" {...rest}>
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
  label: {
    color: colors.actionPrimary,
    fontFamily: 'Barlow_600SemiBold',
    fontSize: fontSize.bodyLarge,
  },
});