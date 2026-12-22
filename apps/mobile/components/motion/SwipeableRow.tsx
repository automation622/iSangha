import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { playHaptic } from '../../lib/haptics';

export interface SwipeAction { label: string; onAction: () => void }

/**
 * Swipe actions with real physics: horizontal pan only (vertical scroll
 * wins via failOffsetY), rubber-band past the reveal, velocity-projected
 * trigger, spring home. Actions also exposed as accessibility actions so
 * swipe is never the only way. Reduce Motion = no swipe, a11y actions stay.
 */
export function SwipeableRow({ left, right, children }: {
  /** Revealed by swiping right. */
  left?: SwipeAction;
  /** Revealed by swiping left. */
  right?: SwipeAction;
  children: ReactNode;
}) {
  const { colors, motion, reduceMotion } = useTheme();
  const x = useSharedValue(0);
  const armed = useSharedValue(0);
  const REVEAL = 96;

  const fire = (side: 'left' | 'right') => {
    playHaptic('select');
    (side === 'left' ? left : right)?.onAction();
  };

  const pan = Gesture.Pan()
    .enabled(!reduceMotion && !!(left || right))
    .activeOffsetX([-14, 14])
    .failOffsetY([-12, 12])
    .onUpdate((e) => {
      let t = e.translationX;
      if (!left && t > 0) t = 0;
      if (!right && t < 0) t = 0;
      const a = Math.abs(t);
      x.value = a > REVEAL ? Math.sign(t) * (REVEAL + (a - REVEAL) * 0.35) : t;
      const now = Math.abs(x.value) > REVEAL * 0.72 ? Math.sign(t) : 0;
      if (now !== armed.value) {
        armed.value = now;
        if (now !== 0) scheduleOnRN(playHaptic, 'tap');
      }
    })
    .onEnd((e) => {
      const projected = x.value + e.velocityX * 0.12;
      if (left && projected > REVEAL * 0.72) scheduleOnRN(fire, 'left');
      else if (right && projected < -REVEAL * 0.72) scheduleOnRN(fire, 'right');
      armed.value = 0;
      x.value = withSpring(0, motion.spring.snappy);
    })
    .onFinalize(() => { x.value = withSpring(0, motion.spring.snappy); });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const leftStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [8, REVEAL * 0.72], [0, 1], 'clamp'),
    transform: [{ scale: interpolate(x.value, [8, REVEAL], [0.85, 1], 'clamp') }],
  }));
  const rightStyle = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [-REVEAL * 0.72, -8], [1, 0], 'clamp'),
    transform: [{ scale: interpolate(x.value, [-REVEAL, -8], [1, 0.85], 'clamp') }],
  }));

  const actions = [
    ...(left ? [{ name: 'swipeLeftAction', label: left.label }] : []),
    ...(right ? [{ name: 'swipeRightAction', label: right.label }] : []),
  ];

  return (
    <View
      style={styles.wrap}
      accessibilityActions={actions}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'swipeLeftAction') fire('left');
        if (e.nativeEvent.actionName === 'swipeRightAction') fire('right');
      }}
    >
      {left ? (
        <Animated.View style={[styles.action, styles.left, { backgroundColor: colors.success as string }, leftStyle]}>
          <Text variant="footnote" style={{ color: '#FFFFFF', fontWeight: '700' }}>{left.label}</Text>
        </Animated.View>
      ) : null}
      {right ? (
        <Animated.View style={[styles.action, styles.right, { backgroundColor: colors.accent as string }, rightStyle]}>
          <Text variant="footnote" style={{ color: '#FFFFFF', fontWeight: '700' }}>{right.label}</Text>
        </Animated.View>
      ) : null}
      <GestureDetector gesture={pan}>
        <Animated.View style={rowStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative' },
  action: {
    position: 'absolute', top: 0, bottom: 0, width: 96,
    alignItems: 'center', justifyContent: 'center', borderRadius: 20,
  },
  left: { left: 0 },
  right: { right: 0 },
});
