import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { Text } from './Text';
import { useTheme } from '../theme';
import { bezierEasing } from '../theme/tokens';

export interface ProgressRingProps {
  value: number;
  size?: 32 | 48 | 72 | 120;
  tone?: 'accent' | 'success' | 'karma' | 'immersive';
  children?: React.ReactNode;
  label: string;
  animate?: boolean;
}

export interface ProgressBarProps {
  value: number;
  height?: 4 | 6 | 8;
  tone?: ProgressRingProps['tone'];
  label: string;
}

export interface SegmentedProgressProps {
  total: number;
  completed: number;
  current?: number;
  size?: 'sm' | 'md';
  label: string;
  tone?: 'accent' | 'immersive';
}

export function ProgressRing({ value, size = 48, tone = 'accent', children, label }: ProgressRingProps) {
  const { colors } = useTheme();
  const stroke = size <= 32 ? 3 : size <= 48 ? 4 : size <= 72 ? 6 : 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(1, Math.max(0, value)));
  const fill =
    tone === 'success'
      ? (colors.success as string)
      : tone === 'karma'
        ? (colors.karmaPoints as string)
        : (colors.accent as string);
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.controlTrack as string} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={fill}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      {children ? (
        <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
      ) : null}
    </View>
  );
}

export function ProgressBar({ value, height = 6, tone = 'accent', label }: ProgressBarProps) {
  const { colors, radius } = useTheme();
  const fill =
    tone === 'success'
      ? (colors.success as string)
      : tone === 'karma'
        ? (colors.karmaPoints as string)
        : (colors.accent as string);
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(1, Math.max(0, value)) * 100) }}>
      <View style={{ height, borderRadius: radius.xs, backgroundColor: colors.controlTrack as string, overflow: 'hidden' }}>
        <View style={{ height, width: `${Math.min(100, Math.max(0, value * 100))}%`, backgroundColor: fill }} />
      </View>
    </View>
  );
}

function SegmentedSegment({
  done,
  cur,
  upcoming,
}: {
  done: boolean;
  cur: boolean;
  upcoming: boolean;
}) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const fill = useSharedValue(done ? 1 : cur ? 0.35 : 0);

  useEffect(() => {
    const target = done ? 1 : cur ? 0.35 : 0;
    fill.value = reduceMotion
      ? target
      : withTiming(target, {
          duration: 240,
          easing: bezierEasing('standard'),
        });
  }, [cur, done, fill, motion.easing.standard, reduceMotion, upcoming]);

  const fillStyle = useAnimatedStyle(() => ({
    opacity: fill.value,
  }));

  return (
    <View
      style={{
        flex: 1,
        height: 6,
        borderRadius: radius.pill,
        backgroundColor: colors.controlTrack as string,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={[
          {
            ...{ position: 'absolute' as const, left: 0, right: 0, top: 0, bottom: 0 },
            backgroundColor: colors.accent as string,
          },
          fillStyle,
        ]}
      />
    </View>
  );
}

export function SegmentedProgress({ total, completed, current, label }: SegmentedProgressProps) {
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: total, now: completed }} style={{ flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: total }).map((_, i) => {
        const done = i < completed;
        const cur = current === i;
        return <SegmentedSegment key={i} done={done} cur={cur} upcoming={!done && !cur} />;
      })}
    </View>
  );
}