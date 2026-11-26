import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedPressable } from './motion/AnimatedPressable';
import { SosSheet } from './SosSheet';
import { useTheme } from '../lib/theme';

export function SosButton({ sessionId }: { sessionId?: string }) {
  const [open, setOpen] = useState(false);
  const { colors, fontSize, spacing } = useTheme();

  return (
    <>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="SOS support"
        accessibilityHint="Opens breathing exercise and crisis helplines"
        onPress={() => setOpen(true)}
        style={[
          styles.fabOuter,
          {
            right: spacing.md,
            bottom: spacing.xxl + 72,
          },
        ]}
        haptic="medium"
      >
        <LinearGradient
          colors={['#305DC7', '#1A2B4A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabRing}
        >
          <View style={[styles.fabInner, { backgroundColor: colors.errorSurface, borderColor: colors.error }]}>
            <Ionicons name="heart-outline" size={20} color={colors.error} />
            <Text style={{ color: colors.error, fontFamily: 'Barlow_700Bold', fontSize: fontSize.caption }}>
              SOS
            </Text>
          </View>
        </LinearGradient>
      </AnimatedPressable>
      <SosSheet visible={open} onClose={() => setOpen(false)} sessionId={sessionId} />
    </>
  );
}

const styles = StyleSheet.create({
  fabOuter: {
    position: 'absolute',
    zIndex: 20,
    borderRadius: 28,
    shadowColor: '#305DC7',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  fabRing: {
    padding: 2,
    borderRadius: 28,
  },
  fabInner: {
    minWidth: 52,
    minHeight: 52,
    borderRadius: 26,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
  },
});