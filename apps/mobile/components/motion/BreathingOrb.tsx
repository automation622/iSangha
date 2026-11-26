import React, { useEffect } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

/** 4-7-8 style visual: inhale expand, exhale contract */
export function BreathingOrb({ phase = 'auto' }: { phase?: 'auto' | 'inhale' | 'exhale' | 'hold' }) {
  const { colors, reduceMotion } = useTheme();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.85);

  useEffect(() => {
    if (reduceMotion) return;
    if (phase !== 'auto') return;
    scale.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 4000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.18, { duration: 7000, easing: Easing.linear }),
        withTiming(1, { duration: 8000, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 4000 }),
        withTiming(1, { duration: 7000 }),
        withTiming(0.75, { duration: 8000 }),
      ),
      -1,
      false,
    );
  }, [phase, reduceMotion, opacity, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <View style={styles.wrap} accessibilityLabel="Breathing guide orb">
      <Animated.View
        style={[
          styles.orb,
          animatedStyle,
          { backgroundColor: colors.actionPrimary },
          Platform.OS === 'web' ? ({ transformOrigin: 'center center' } as ViewStyle) : null,
        ]}
      >
        <View style={[styles.inner, { backgroundColor: colors.baseBlue2 }]} />
      </Animated.View>
    </View>
  );
}

// Fallback without linear-gradient dep - use nested views
const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 24 },
  orb: {
    width: 160,
    height: 160,
    borderRadius: 80,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#305DC7',
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  inner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    opacity: 0.35,
  },
});