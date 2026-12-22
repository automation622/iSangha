import React from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme';

/**
 * Liquid-glass rim, adapted (principles only) from MengTo's DesignCode
 * black/refract liquid-glass skills to React Native — no shader code:
 *  - flat centre: gradients fade to transparent before the label zone,
 *    so text stays crisp and contrast is untouched;
 *  - bevel/shoulder refraction lives at the rim only (top/bottom/side
 *    light bands hugging the edge);
 *  - rim light is sampled from the theme's surroundings token
 *    (gold in Cinematic, amber in Dawn Glass, phase/system equivalents);
 *  - press indents (PressableScale) and release sends a sheen wave
 *    across the shoulder while the rim settles on an elastic spring;
 *  - reduced motion: static rim, no sweep, no settle.
 * Works identically on web (LinearGradient) and native; no Skia needed.
 */

export function withAlpha(color: string, alpha: number): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (hex) {
    const n = parseInt(hex[1], 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
  }
  const rgba = /^rgba?\(([^)]+)\)$/i.exec(color.trim());
  if (rgba) {
    const [r, g, b] = rgba[1].split(',').map((p) => p.trim());
    return `rgba(${r},${g},${b},${alpha})`;
  }
  return color;
}

export interface LiquidRimProps {
  /** Corner radius of the host surface, so the rim hugs its bevel. */
  radius: number;
  /** 0..1 — selected/active surfaces catch more rim light. */
  strength?: number;
  /** Drive press indent brightening + release sheen wave. */
  pressed?: boolean;
  /** Override rim colour; defaults to the identity rim token. */
  color?: string;
}

export function LiquidRim({ radius, strength = 0.6, pressed = false, color }: LiquidRimProps) {
  const theme = useTheme();
  const { colors, motion, reduceMotion, scheme } = theme;
  // goldText is the identity rim token: #F2D492 gold (Cinematic),
  // #7A4F00 amber (Dawn Glass), phase/system equivalents elsewhere.
  const rim = color ?? (colors.goldText as string);
  const [width, setWidth] = React.useState(0);
  const glow = useSharedValue(strength);
  const sheen = useSharedValue(0);
  const wasPressed = React.useRef(false);

  React.useEffect(() => {
    const target = pressed ? Math.min(1, strength + 0.4) : strength;
    glow.value = reduceMotion ? target : withSpring(target, motion.spring.bouncy);
    if (!pressed && wasPressed.current && !reduceMotion) {
      // Wave release: one sheen pass across the shoulder, then rest.
      sheen.value = 0;
      sheen.value = withTiming(1, {
        duration: motion.duration.containerTransform,
        easing: Easing.out(Easing.cubic),
      });
    }
    wasPressed.current = pressed;
  }, [glow, motion.duration.containerTransform, motion.spring.bouncy, pressed, reduceMotion, sheen, strength]);

  const rimStyle = useAnimatedStyle(() => ({ opacity: glow.value }));
  const sheenStyle = useAnimatedStyle(() => ({
    opacity: interpolate(sheen.value, [0, 0.15, 0.85, 1], [0, 1, 1, 0]),
    transform: [
      { translateX: interpolate(sheen.value, [0, 1], [-width * 0.7, width * 1.1]) },
      { skewX: '-18deg' },
    ],
  }));

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - width) > 1) setWidth(w);
  };

  const shade = scheme === 'dark' ? 'rgba(0,0,0,0.28)' : 'rgba(43,33,24,0.14)';

  return (
    <View
      pointerEvents="none"
      onLayout={onLayout}
      style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, rimStyle]}>
        {/* Top-edge light catch + bottom shoulder shade; centre stays flat. */}
        <LinearGradient
          colors={[withAlpha(rim, 0.55), 'transparent', 'transparent', shade]}
          locations={[0, 0.18, 0.82, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Side shoulders: refraction bands at the left/right rim only. */}
        <LinearGradient
          colors={[withAlpha(rim, 0.32), 'transparent', 'transparent', withAlpha(rim, 0.32)]}
          locations={[0, 0.1, 0.9, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Fine rim line, brightest where light lands on the top lip. */}
        <View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: radius, borderWidth: 1, borderColor: withAlpha(rim, 0.45) },
          ]}
        />
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: '14%',
            right: '14%',
            height: 1,
            backgroundColor: withAlpha(rim, 0.85),
          }}
        />
      </Animated.View>
      {width > 0 && !reduceMotion ? (
        <Animated.View
          style={[
            {
              position: 'absolute',
              top: -8,
              bottom: -8,
              left: 0,
              width: width * 0.45,
            },
            sheenStyle,
          ]}
        >
          <LinearGradient
            colors={['transparent', withAlpha(rim, 0.35), 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}
