import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from './PrimaryButton';
import { colors, fontSize, radius, spacing } from '../theme';

type Props = {
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
};

export function BlockerCard({ title, body, actionLabel, onAction }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <PrimaryButton title={actionLabel} onPress={onAction} style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.warningSurface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.warning,
    gap: spacing.md,
  },
  title: {
    fontFamily: 'Barlow_700Bold',
    fontSize: fontSize.heading4,
    color: colors.textPrimary,
  },
  body: {
    fontFamily: 'Barlow_400Regular',
    fontSize: fontSize.body,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  btn: { alignSelf: 'stretch' },
});