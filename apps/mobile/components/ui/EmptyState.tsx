import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

type Props = {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, body, actionLabel, onAction }: Props) {
  const { colors, fontSize, spacing } = useTheme();
  return (
    <View style={[styles.wrap, { padding: spacing.lg }]} accessibilityRole="text">
      <Text
        style={{
          fontFamily: 'Barlow_700Bold',
          fontSize: fontSize.heading4,
          color: colors.textPrimary,
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontFamily: 'Barlow_400Regular',
          fontSize: fontSize.body,
          color: colors.textSecondary,
          textAlign: 'center',
          marginTop: spacing.sm,
          lineHeight: 22,
        }}
      >
        {body}
      </Text>
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} style={{ marginTop: spacing.md }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
});