import { createContext, useContext, type ReactNode } from 'react';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

const ScrollCtx = createContext<SharedValue<number> | null>(null);
export const ScreenScrollProvider = ({ value, children }: { value: SharedValue<number>; children: ReactNode }) => (
  <ScrollCtx.Provider value={value}>{children}</ScrollCtx.Provider>
);

/** Hero parallax: image drifts at 0.5x scroll, scale 1->1.08 (motion-arch §1). */
export function ParallaxImage({ children, height }: { children: ReactNode; height: number }) {
  const scrollY = useContext(ScrollCtx);
  const { reduceMotion } = useTheme();
  const style = useAnimatedStyle(() => {
    if (!scrollY || reduceMotion) return { transform: [{ translateY: 0 }, { scale: 1.08 }] };
    const y = scrollY.value;
    return {
      transform: [
        { translateY: interpolate(y, [0, height], [0, height * 0.5], 'clamp') },
        { scale: interpolate(y, [-height, 0, height], [1.16, 1.08, 1.08], 'clamp') },
      ],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, style]}>
      {children}
    </Animated.View>
  );
}
