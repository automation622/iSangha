import React, { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import { springSoft } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  progress: number;
  label?: string;
  centerText?: string;
  /** Light rings + white labels for navy hero */
  onDark?: boolean;
  size?: number;
};

export function ProgressRing({ progress, label, centerText, onDark, size = 56 }: Props) {
  const { colors, reduceMotion, fontSize } = useTheme();
  const stroke = 5;
  const radius = (size - stroke) / 2;
  const c = 2 * Math.PI * radius;
  const animated = useSharedValue(0);

  useEffect(() => {
    animated.value = reduceMotion ? progress : withSpring(progress, springSoft);
  }, [animated, progress, reduceMotion]);

  const props = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - animated.value),
  }));

  const trackStroke = onDark ? 'rgba(255,255,255,0.35)' : colors.border;
  const progressStroke = onDark ? '#FFFFFF' : colors.actionPrimary;
  const centerColor = onDark ? '#FFFFFF' : colors.textPrimary;

  return (
    <View
      style={styles.wrap}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
    >
      <View
        style={[
          { width: size, height: size, alignItems: 'center', justifyContent: 'center' },
          onDark && Platform.OS === 'web' ? ({ color: '#FFFFFF' } as object) : null,
        ]}
      >
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <G transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={trackStroke}
              strokeWidth={stroke}
              fill="none"
            />
            <AnimatedCircle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={progressStroke}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${c} ${c}`}
              animatedProps={props}
              strokeLinecap="round"
            />
          </G>
        </Svg>
        {centerText ? (
          <Text
            style={[
              {
                fontFamily: 'Barlow_700Bold',
                fontSize: centerText.length > 3 ? fontSize.caption : fontSize.bodySmall,
                color: centerColor,
                zIndex: 1,
                ...(Platform.OS === 'web' && onDark
                  ? ({ color: '#FFFFFF', WebkitTextFillColor: '#FFFFFF' } as object)
                  : null),
              },
              onDark && Platform.OS === 'web'
                ? ({ textShadow: '0 1px 4px rgba(0,0,0,0.45)' } as object)
                : null,
            ]}
          >
            {centerText}
          </Text>
        ) : null}
      </View>
      {label ? (
        <Text
          style={[
            styles.label,
            { color: onDark ? 'rgba(255,255,255,0.9)' : colors.textSecondary, fontSize: fontSize.caption },
          ]}
        >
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