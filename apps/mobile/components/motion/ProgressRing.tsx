import { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ProgressRing as UiProgressRing, Text, type ProgressRingProps } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type LegacyProps = {
  progress: number;
  label?: string;
  centerText?: string;
  onDark?: boolean;
  size?: number;
};

export function ProgressRing({ progress, label, centerText, onDark, size = 56 }: LegacyProps) {
  const snapped = size <= 52 ? 48 : size <= 64 ? 48 : 72;
  return (
    <UiProgressRing
      value={progress}
      size={snapped as ProgressRingProps['size']}
      tone={onDark ? 'immersive' : 'accent'}
      label={label ?? 'Progress'}
    >
      {centerText ? <Text variant="caption">{centerText}</Text> : null}
    </UiProgressRing>
  );
}

export type CountdownRingProps = {
  remainingSeconds: number;
  totalSeconds: number;
  size?: number;
  onDark?: boolean;
  label?: string;
};

export function CountdownRing({
  remainingSeconds,
  totalSeconds,
  size = 168,
  onDark,
  label = 'Session countdown',
}: CountdownRingProps) {
  const { colors, immersive, motion, reduceMotion } = useTheme();
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target =
    totalSeconds > 0 ? Math.min(1, Math.max(0, remainingSeconds / totalSeconds)) : 0;

  const progress = useSharedValue(target);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, {
      duration: motion.duration.fast,
      easing: Easing.bezier(0.2, 0, 0, 1),
    });
  }, [motion.duration.fast, progress, reduceMotion, target]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - progress.value),
  }));

  const track = onDark ? (immersive.control as string) : (colors.controlTrack as string);
  const fill = onDark ? (colors.accent as string) : (colors.accent as string);
  const textColor = onDark ? (immersive.text as string) : (colors.text as string);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timeLabel = `${minutes}:${String(seconds).padStart(2, '0')}`;

  return (
    <View
      accessibilityRole="timer"
      accessibilityLabel={label}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={fill}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeLinecap="round"
          animatedProps={animatedProps}
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
        <Animated.Text
          key={remainingSeconds}
          entering={reduceMotion ? undefined : FadeIn.duration(180)}
          exiting={reduceMotion ? undefined : FadeOut.duration(90)}
          style={{
            fontFamily: 'Barlow_600SemiBold',
            fontSize: 36,
            lineHeight: 42,
            color: textColor,
            fontVariant: ['tabular-nums'],
          }}
        >
          {timeLabel}
        </Animated.Text>
      </View>
    </View>
  );
}