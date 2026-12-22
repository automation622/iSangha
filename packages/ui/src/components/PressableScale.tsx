import React, { useRef, useState } from 'react';
import { Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { haptic, type HapticKind } from '../haptics';
import { useTheme } from '../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  scaleTo?: number;
  haptic?: HapticKind | 'none';
  style?: StyleProp<ViewStyle>;
  focusRadius?: number;
  /** Ignore repeat presses for this many ms (async submit guard). 0 = off. */
  pressGuardMs?: number;
  /** Liquid-glass release: elastic overshoot settle instead of press spring. */
  elastic?: boolean;
}

export function PressableScale({
  scaleTo = 0.97,
  haptic: hapticKind = 'light',
  style,
  focusRadius = 12,
  pressGuardMs = 0,
  elastic = false,
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  children,
  ...rest
}: PressableScaleProps) {
  const { reduceMotion, colors, motion, scheme } = useTheme();
  const scale = useSharedValue(1);
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const lastPress = useRef(0);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const feedbackOpacity = disabled ? 0.45 : reduceMotion && pressed ? 0.72 : 1;
  // press spring (~180–200ms settle); skipped entirely when reduceMotion is on
  const spring = motion.spring.press;
  return (
    <AnimatedPressable
      style={[
        style,
        anim,
        { opacity: feedbackOpacity },
        Platform.OS === 'web' && focused
          ? { outlineStyle: 'solid', outlineWidth: 2, outlineColor: colors.focusRing as string, outlineOffset: 2, borderRadius: focusRadius }
          : undefined,
      ]}
      disabled={disabled}
      onPressIn={(e) => {
        setPressed(true);
        if (!reduceMotion) scale.value = withSpring(scaleTo, spring);
        // Haptic in the same frame as the press visual (expo-animation):
        // firing on release lags the scale and reads as a glitch.
        if (!disabled && hapticKind !== 'none') haptic(hapticKind);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        if (!reduceMotion) scale.value = withSpring(1, elastic ? motion.spring.bouncy : spring);
        onPressOut?.(e);
      }}
      onPress={(e) => {
        const now = Date.now();
        if (pressGuardMs > 0 && now - lastPress.current < pressGuardMs) return;
        lastPress.current = now;
        onPress?.(e);
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...rest}
      hitSlop={rest.hitSlop ?? 6}
      pressRetentionOffset={rest.pressRetentionOffset ?? { top: 12, left: 12, bottom: 12, right: 12 }}
    >
      {children}
    </AnimatedPressable>
  );
}
