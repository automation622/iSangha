import React, { useEffect } from 'react';
import { type ViewProps } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { staggerDelay } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

export function StaggeredFadeIn({
  index,
  children,
  ...rest
}: ViewProps & { index: number; children: React.ReactNode }) {
  const { reduceMotion } = useTheme();
  if (reduceMotion) return <Animated.View {...rest}>{children}</Animated.View>;
  return (
    <Animated.View entering={FadeInDown.delay(staggerDelay(index, false)).springify()} {...rest}>
      {children}
    </Animated.View>
  );
}