import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedReaction,
  useDerivedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { ProgressRing as UiProgressRing, Text, type ProgressRingProps } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { SkiaProgressRing } from './SkiaProgressRing';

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
  /** Session-clock mode: ring + numeral derive from these shared values
   *  on the UI thread, flowing continuously instead of stepping per second. */
  remainingShared?: SharedValue<number>;
  totalShared?: SharedValue<number>;
};

function formatTime(totalSeconds: number) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Two-layer numeral crossfade, 120ms, no remount (no key change). */
function CrossfadeNumeral({
  label,
  color,
  reduceMotion,
}: {
  label: string;
  color: string;
  reduceMotion: boolean;
}) {
  const [layers, setLayers] = useState<{ current: string; previous: string | null }>({
    current: label,
    previous: null,
  });
  const currentOpacity = useSharedValue(1);
  const previousOpacity = useSharedValue(0);

  useEffect(() => {
    if (layers.current === label) return;
    setLayers((l) => ({ current: label, previous: l.current }));
    if (reduceMotion) {
      currentOpacity.value = 1;
      previousOpacity.value = 0;
      return;
    }
    previousOpacity.value = 1;
    previousOpacity.value = withTiming(0, { duration: 120, easing: Easing.bezier(0.2, 0, 0, 1) });
    currentOpacity.value = 0;
    currentOpacity.value = withTiming(1, { duration: 120, easing: Easing.bezier(0.2, 0, 0, 1) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, reduceMotion]);

  const currentStyle = useAnimatedStyle(() => ({ opacity: currentOpacity.value }));
  const previousStyle = useAnimatedStyle(() => ({ opacity: previousOpacity.value }));
  const textStyle = {
    fontFamily: 'Barlow_600SemiBold',
    fontSize: 36,
    lineHeight: 42,
    color,
    fontVariant: ['tabular-nums'] as const,
  };

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      {layers.previous ? (
        <Animated.Text style={[previousStyle, textStyle, { position: 'absolute' }]}>
          {layers.previous}
        </Animated.Text>
      ) : null}
      <Animated.Text style={[currentStyle, textStyle]}>{layers.current}</Animated.Text>
    </View>
  );
}

export function CountdownRing({
  remainingSeconds,
  totalSeconds,
  size = 168,
  onDark,
  label = 'Session countdown',
  remainingShared,
  totalShared,
}: CountdownRingProps) {
  const { colors, immersive, motion, reduceMotion } = useTheme();
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target =
    totalSeconds > 0 ? Math.min(1, Math.max(0, remainingSeconds / totalSeconds)) : 0;

  const progress = useSharedValue(target);

  useEffect(() => {
    if (remainingShared) return; // session clock drives the ring directly
    if (reduceMotion) {
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, {
      duration: motion.duration.fast,
      easing: Easing.bezier(0.2, 0, 0, 1),
    });
  }, [motion.duration.fast, progress, reduceMotion, remainingShared, target]);

  const ringProgress = useDerivedValue(() =>
    remainingShared && totalShared && totalShared.value > 0
      ? Math.min(1, Math.max(0, remainingShared.value / totalShared.value))
      : progress.value,
  );

  const animatedProps = useAnimatedProps(() => {
    const p =
      remainingShared && totalShared && totalShared.value > 0
        ? Math.min(1, Math.max(0, remainingShared.value / totalShared.value))
        : progress.value;
    return { strokeDashoffset: c * (1 - p) };
  });

  const track = onDark ? (immersive.control as string) : (colors.controlTrack as string);
  const fill = colors.accent as string;
  const textColor = onDark ? (immersive.text as string) : (colors.text as string);

  // Numeral text updates once per second via reaction; the ring itself
  // never waits for JS.
  const [displaySeconds, setDisplaySeconds] = useState(remainingSeconds);
  useAnimatedReaction(
    () => (remainingShared ? Math.ceil(remainingShared.value) : null),
    (current, previous) => {
      'worklet';
      if (current !== null && current !== previous) {
        scheduleOnRN(setDisplaySeconds, current);
      }
    },
  );
  const timeLabel = formatTime(remainingShared ? displaySeconds : remainingSeconds);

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
      {Platform.OS !== 'web' ? <SkiaProgressRing size={size} progress={ringProgress} /> : null}
      <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
        <CrossfadeNumeral label={timeLabel} color={textColor} reduceMotion={reduceMotion} />
      </View>
    </View>
  );
}
