import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@isangha/ui';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export function StreakFlame({ streak, onDark }: { streak: number; onDark?: boolean }) {
  const { colors, reduceMotion } = useTheme();
  const y = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion || streak < 1) return;
    y.value = withRepeat(
      withSequence(withTiming(-3, { duration: 400 }), withTiming(0, { duration: 400 })),
      -1,
      true,
    );
  }, [reduceMotion, streak, y]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));

  return (
    <Animated.View style={[styles.wrap, style]} accessibilityLabel={`${streak} day streak`}>
      <Ionicons name="flame" size={20} color={onDark ? (colors.textInverse as string) : (colors.warning as string)} />
      <Text variant="bodyStrong" tone={onDark ? 'inverse' : 'warning'}>
        {streak}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});