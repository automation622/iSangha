import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { springSoft } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  progress: number;
  label?: string;
  centerText?: string;
  centerOnPrimary?: boolean;
  size?: number;
};

export function ProgressRing({ progress, label, centerText, centerOnPrimary, size = 56 }: Props) {
  const { colors, reduceMotion, fontSize } = useTheme();
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const c = 2 * Math.PI * radius;
  const animated = useSharedValue(0);

  useEffect(() => {
    animated.value = reduceMotion
      ? progress
      : withSpring(progress, springSoft);
  }, [animated, progress, reduceMotion]);

  const props = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - animated.value),
  }));

  return (
    <View
      style={styles.wrap}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
    >
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={stroke}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.actionPrimary}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          animatedProps={props}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {centerText ? (
        <Text
          style={{
            fontFamily: 'Barlow_700Bold',
            fontSize: centerText.length > 3 ? fontSize.caption : fontSize.bodySmall,
            color: centerOnPrimary ? '#FFFFFF' : colors.textPrimary,
          }}
        >
          {centerText}
        </Text>
      ) : null}
      </View>
      {label ? (
        <Text style={[styles.label, { color: colors.textSecondary, fontSize: fontSize.caption }]}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 4 },
  label: { fontFamily: 'Barlow_500Medium' },
});