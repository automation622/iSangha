import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export function StreakFlame({ streak, onDark }: { streak: number; onDark?: boolean }) {
  const { colors, fontSize, reduceMotion } = useTheme();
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
      <Text style={styles.flame}>🔥</Text>
      <Text
        style={{
          fontFamily: 'Barlow_700Bold',
          color: onDark ? '#FFFFFF' : colors.warning,
          fontSize: fontSize.body,
        }}
      >
        {streak}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  flame: { fontSize: 20 },
});