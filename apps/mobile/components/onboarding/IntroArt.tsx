import { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Line } from 'react-native-svg';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

export interface IntroArtProps {
  slide: 0 | 1 | 2;
  active?: boolean;
}

export function IntroArt({ slide, active = true }: IntroArtProps) {
  const { colors, reduceMotion } = useTheme();
  const scale = useSharedValue(active ? 1 : 0.96);
  const opacity = useSharedValue(active ? 1 : 0.6);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = 1;
      opacity.value = 1;
      return;
    }
    scale.value = withTiming(active ? 1 : 0.96, { duration: 280 });
    opacity.value = withTiming(active ? 1 : 0.6, { duration: 280 });
  }, [active, opacity, reduceMotion, scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const stroke = colors.illustrationStroke as string;
  const fillA = colors.illustrationFillA as string;
  const fillB = colors.illustrationFillB as string;
  const fillC = colors.illustrationFillC as string;
  const accent = colors.accent as string;

  return (
    <Animated.View
      style={[{ width: 240, height: 240, alignItems: 'center', justifyContent: 'center' }, animStyle]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={240} height={240} viewBox="0 0 240 240">
        {slide === 0 ? (
          <>
            <Circle cx={120} cy={120} r={72} fill={fillC} fillOpacity={0.35} />
            <Circle cx={120} cy={120} r={56} fill="none" stroke={accent} strokeWidth={2} strokeOpacity={0.35} />
            <Circle cx={120} cy={120} r={80} fill="none" stroke={stroke} strokeWidth={1.5} strokeOpacity={0.4} />
          </>
        ) : null}
        {slide === 1 ? (
          <>
            <Circle cx={120} cy={120} r={58} fill="none" stroke={stroke} strokeWidth={1.5} strokeOpacity={0.35} />
            {[
              [120, 52],
              [178, 98],
              [158, 162],
              [82, 162],
            ].map(([cx, cy], i) => (
              <Circle key={i} cx={cx} cy={cy} r={22} fill={i % 2 === 0 ? fillA : fillB} fillOpacity={0.85} />
            ))}
          </>
        ) : null}
        {slide === 2 ? (
          <>
            <Ellipse
              cx={120}
              cy={120}
              rx={78}
              ry={42}
              fill="none"
              stroke={stroke}
              strokeWidth={1.5}
              strokeOpacity={0.45}
              transform="rotate(-28 120 120)"
            />
            <Ellipse
              cx={120}
              cy={120}
              rx={78}
              ry={42}
              fill="none"
              stroke={accent}
              strokeWidth={2}
              strokeOpacity={0.55}
              transform="rotate(32 120 120)"
            />
            <Circle cx={120} cy={120} r={10} fill={accent} fillOpacity={0.9} />
            <Line x1={98} y1={108} x2={142} y2={132} stroke={stroke} strokeWidth={1} strokeOpacity={0.3} />
          </>
        ) : null}
      </Svg>
      <View style={{ position: 'absolute', width: 240, height: 240 }} />
    </Animated.View>
  );
}