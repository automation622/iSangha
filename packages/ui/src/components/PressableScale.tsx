import React, { useState } from 'react';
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
}

export function PressableScale({
  scaleTo = 0.97,
  haptic: hapticKind = 'light',
  style,
  focusRadius = 12,
  onPressIn,
  onPressOut,
  onPress,
  children,
  ...rest
}: PressableScaleProps) {
  const { reduceMotion, colors, motion, scheme } = useTheme();
  const scale = useSharedValue(1);
  const [focused, setFocused] = useState(false);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  // press spring (~180–200ms settle); skipped entirely when reduceMotion is on
  const spring = motion.spring.press;
  return (
    <AnimatedPressable
      style={[
        style,
        anim,
        Platform.OS === 'web' && focused
          ? { outlineStyle: 'solid', outlineWidth: 2, outlineColor: colors.focusRing as string, outlineOffset: 2, borderRadius: focusRadius }
          : undefined,
      ]}
      onPressIn={(e) => {
        if (!reduceMotion) scale.value = withSpring(scaleTo, spring);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        if (!reduceMotion) scale.value = withSpring(1, spring);
        onPressOut?.(e);
      }}
      onPress={(e) => {
        if (hapticKind !== 'none') haptic(hapticKind);
        onPress?.(e);
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}
