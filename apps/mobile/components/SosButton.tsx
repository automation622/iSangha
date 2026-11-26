import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { AnimatedPressable } from './motion/AnimatedPressable';
import { SosSheet } from './SosSheet';
import { useTheme } from '../lib/theme';
import { useApp } from '../lib/AppContext';

export function SosButton({ sessionId }: { sessionId?: string }) {
  const { sosVisible, openSos, closeSos } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  return (
    <>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="SOS support"
        accessibilityHint="Opens breathing exercise and crisis helplines"
        onPress={openSos}
        style={[
          styles.fab,
          {
            backgroundColor: colors.error,
            right: spacing.md,
            bottom: spacing.xxl + 72,
          },
        ]}
        haptic="medium"
      >
        <Text style={{ color: colors.textInverse, fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodySmall }}>
          SOS
        </Text>
      </AnimatedPressable>
      <SosSheet visible={sosVisible} onClose={closeSos} sessionId={sessionId} />
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    minWidth: 48,
    minHeight: 48,
    borderRadius: 24,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
    zIndex: 20,
  },
});