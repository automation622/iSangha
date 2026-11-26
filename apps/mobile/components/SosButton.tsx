import React, { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedPressable } from './motion/AnimatedPressable';
import { SosSheet } from './SosSheet';
import { useTheme } from '../lib/theme';

type Props = {
  sessionId?: string;
  /** Tab screens: header-right to avoid overlapping scroll content & bottom CTAs */
  placement?: 'top' | 'bottom';
  /** Header chip vs floating FAB (call screens) */
  variant?: 'inline' | 'floating';
};

function SosFab({ onPress }: { onPress: () => void }) {
  const { colors, fontSize } = useTheme();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel="SOS support"
      accessibilityHint="Opens breathing exercise and crisis helplines"
      onPress={onPress}
      style={styles.fabOuter}
      haptic="medium"
    >
      <LinearGradient
        colors={['#305DC7', '#1A2B4A']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.fabRing}
      >
        <View style={[styles.fabInner, { backgroundColor: colors.errorSurface, borderColor: colors.error }]}>
          <Ionicons name="heart-outline" size={18} color={colors.error} />
          <Text style={{ color: colors.error, fontFamily: 'Barlow_700Bold', fontSize: fontSize.caption }}>
            SOS
          </Text>
        </View>
      </LinearGradient>
    </AnimatedPressable>
  );
}

export function SosButton({ sessionId, placement = 'top', variant = 'floating' }: Props) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const resolvedVariant = placement === 'top' ? 'inline' : variant;

  const positionStyle =
    resolvedVariant === 'floating' && placement === 'bottom'
      ? { position: 'absolute' as const, bottom: insets.bottom + 88, right: 16, zIndex: 20 }
      : resolvedVariant === 'floating' && placement === 'top'
        ? { position: 'absolute' as const, top: insets.top + 52, right: 12, zIndex: 20 }
        : null;

  return (
    <>
      {resolvedVariant === 'inline' ? (
        <SosFab onPress={() => setOpen(true)} />
      ) : (
        <View style={positionStyle}>
          <SosFab onPress={() => setOpen(true)} />
        </View>
      )}
      <SosSheet visible={open} onClose={() => setOpen(false)} sessionId={sessionId} />
    </>
  );
}

const styles = StyleSheet.create({
  fabOuter: {
    borderRadius: 24,
    shadowColor: '#305DC7',
    shadowOpacity: Platform.OS === 'web' ? 0.2 : 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  fabRing: {
    padding: 2,
    borderRadius: 24,
  },
  fabInner: {
    minHeight: 40,
    borderRadius: 22,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
  },
});