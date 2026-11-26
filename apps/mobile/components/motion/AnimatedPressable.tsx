import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, type PressableProps, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { springSnappy } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

type Props = PressableProps & {
  haptic?: 'light' | 'medium' | 'none';
  children: React.ReactNode;
};

export function AnimatedPressable({ haptic = 'light', children, onPressIn, onPressOut, ...rest }: Props) {
  const scale = useSharedValue(1);
  const { reduceMotion } = useTheme();

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const webOrigin =
    Platform.OS === 'web' ? ({ transformOrigin: 'center center' } as ViewStyle) : null;

  return (
    <AnimatedPressableBase
      {...rest}
      style={[webOrigin, style, rest.style]}
      onPressIn={(e) => {
        scale.value = reduceMotion ? 1 : withSpring(0.97, springSnappy);
        if (haptic !== 'none') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, springSnappy);
        onPressOut?.(e);
      }}
    >
      {children}
    </AnimatedPressableBase>
  );
}