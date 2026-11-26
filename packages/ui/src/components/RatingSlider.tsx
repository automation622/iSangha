import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, spacing } from '../theme';

type Props = {
  value: number;
  onChange: (v: number) => void;
  label: string;
};

export function RatingSlider({ value, onChange, label }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => onChange(n)}
            style={[styles.dot, value === n && styles.dotActive]}
          >
            <Text style={[styles.dotText, value === n && styles.dotTextActive]}>
              {n}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: {
    fontFamily: 'Barlow_600SemiBold',
    fontSize: fontSize.body,
    color: colors.textPrimary,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  dot: {
    width: 44,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  dotActive: {
    backgroundColor: colors.actionPrimary,
    borderColor: colors.actionPrimary,
  },
  dotText: {
    fontFamily: 'Barlow_500Medium',
    fontSize: fontSize.bodySmall,
    color: colors.textPrimary,
  },
  dotTextActive: { color: colors.textOnPrimary },
});