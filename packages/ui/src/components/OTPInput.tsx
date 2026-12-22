import { useEffect, useRef, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  cancelAnimation,
  interpolateColor,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import Svg, { Path } from 'react-native-svg';
import { Text } from './Text';
import { useFrame } from '../theme/FrameContext';
import { useTheme } from '../theme';
import { useAppActive } from './useAppActive';

const CHECK_LENGTH = 22;
/** Cinematic gold token (design-tokens cinematic.gold) — OTP focus ring. */
const GOLD = '#C9A227';
const CELL_GAP = 8;
const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  onComplete?: (code: string) => void;
  error?: boolean;
  verified?: boolean;
  /** Breathing verifying state: gentle row pulse while server checks. */
  verifying?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  accessibilityLabel?: string;
  testID?: string;
}

function OtpCell({
  digit,
  error,
  verified,
  index,
  cellW,
  prevDigit,
  active,
  focused,
  cascade,
}: {
  digit: string;
  error: boolean;
  verified: boolean;
  index: number;
  cellW: number;
  prevDigit: string;
  active: boolean;
  focused: boolean;
  cascade: boolean;
}) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const appActive = useAppActive();
  const digitScale = useSharedValue(1);
  const digitY = useSharedValue(0);
  const digitOpacity = useSharedValue(1);
  const caretOpacity = useSharedValue(0);
  const stateProgress = useSharedValue(0);
  const errorProgress = useSharedValue(0);
  const [leavingDigit, setLeavingDigit] = useState('');
  const draw = useSharedValue(verified ? 1 : 0);

  useEffect(() => {
    if (digit === prevDigit) return;
    if (!digit.trim() && prevDigit.trim()) {
      // Delete-exit: keep the removed digit mounted just long enough to
      // roll down and fade, instead of vanishing on backspace.
      if (reduceMotion) return;
      setLeavingDigit(prevDigit);
      digitScale.value = 1;
      digitY.value = 0;
      digitOpacity.value = 1;
      digitY.value = withSpring(14, motion.spring.snappy);
      digitScale.value = withSpring(0.82, motion.spring.snappy);
      digitOpacity.value = withTiming(0, { duration: motion.duration.fast }, (finished) => {
        if (finished) scheduleOnRN(setLeavingDigit, '');
      });
      return;
    }
    if (!digit.trim()) return;
    setLeavingDigit('');
    if (reduceMotion) {
      digitScale.value = 1;
      digitY.value = 0;
      digitOpacity.value = 1;
      return;
    }
    const delay = cascade ? index * 45 : 0;
    digitScale.value = 0.7;
    digitY.value = 14;
    digitOpacity.value = 0;
    digitScale.value = withDelay(delay, withSequence(
      withSpring(1.08, motion.spring.bouncy),
      withSpring(1, motion.spring.bouncy),
    ));
    digitY.value = withDelay(delay, withSpring(0, motion.spring.float ?? motion.spring.gentle));
    digitOpacity.value = withDelay(delay, withSpring(1, motion.spring.gentle));
  }, [cascade, digit, digitOpacity, digitScale, digitY, index, motion.duration.fast, motion.spring.bouncy, motion.spring.float, motion.spring.gentle, motion.spring.snappy, prevDigit, reduceMotion]);

  useEffect(() => {
    if (!verified) {
      draw.value = 0;
      return;
    }
    draw.value = reduceMotion
      ? 1
      : withDelay(
          Math.min(index, 5) * 40,
          withTiming(1, { duration: 240, easing: Easing.out(Easing.quad) }),
        );
  }, [draw, index, reduceMotion, verified]);

  useEffect(() => {
    stateProgress.value = reduceMotion
      ? (verified ? 1 : 0)
      : withSpring(verified ? 1 : 0, motion.spring.gentle);
  }, [motion.spring.gentle, reduceMotion, stateProgress, verified]);

  useEffect(() => {
    errorProgress.value = reduceMotion
      ? (error ? 1 : 0)
      : withSpring(error ? 1 : 0, motion.spring.snappy);
  }, [error, errorProgress, motion.spring.snappy, reduceMotion]);

  const showCaret = active && focused && !digit.trim() && !verified && !error;
  useEffect(() => {
    cancelAnimation(caretOpacity);
    if (!showCaret) { caretOpacity.value = 0; return; }
    caretOpacity.value = reduceMotion || !appActive ? 1 : withRepeat(withTiming(0.15, { duration: 520 }), -1, true);
    return () => cancelAnimation(caretOpacity);
  }, [appActive, caretOpacity, reduceMotion, showCaret]);

  const digitStyle = useAnimatedStyle(() => ({
    opacity: digitOpacity.value,
    transform: [{ translateY: digitY.value }, { scale: digitScale.value }],
  }));
  const caretStyle = useAnimatedStyle(() => ({ opacity: caretOpacity.value }));
  const cellStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      errorProgress.value,
      [0, 1],
      [
        interpolateColor(stateProgress.value, [0, 1], [colors.controlBorder as string, colors.success as string]),
        colors.danger as string,
      ],
    ),
    backgroundColor: interpolateColor(
      errorProgress.value,
      [0, 1],
      [
        interpolateColor(stateProgress.value, [0, 1], [colors.glassFillStrong as string, colors.successSoft as string]),
        colors.dangerSoft as string,
      ],
    ),
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - draw.value),
  }));

  const showCheck = verified;
  const visibleDigit = digit.trim() || leavingDigit;
  const showDigit = visibleDigit && !showCheck;

  return (
    <Animated.View
      style={[
        {
          width: cellW,
          height: 56,
          borderRadius: radius.md,
          borderWidth: 1,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        cellStyle,
      ]}
    >
      {showCheck ? (
        <Svg width={22} height={22} viewBox="0 0 24 24">
          <AnimatedPath
            d="M5 13l4 4L19 7"
            stroke={colors.success as string}
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={CHECK_LENGTH}
            animatedProps={checkProps}
          />
        </Svg>
      ) : null}
      {showCaret ? (
        <Animated.View pointerEvents="none" style={[{ width: 2, height: 24, borderRadius: 1, backgroundColor: GOLD }, caretStyle]} />
      ) : null}
      {showDigit ? (
        <Animated.View style={digitStyle}>
          <Text variant="numeralM">{visibleDigit}</Text>
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}

export function OTPInput({
  value,
  onChange,
  length = 6,
  onComplete,
  error,
  verified,
  verifying,
  disabled,
  autoFocus = true,
  accessibilityLabel = 'Verification code',
  testID,
}: OTPInputProps) {
  const { colors, layout, motion, radius, reduceMotion } = useTheme();
  const appActive = useAppActive();
  const { width: frameWidth } = useFrame();
  const inputRef = useRef<TextInput | null>(null);
  const [focused, setFocused] = useState(autoFocus);
  const [available, setAvailable] = useState(0);
  const [prevDigits, setPrevDigits] = useState<string[]>(Array(length).fill(''));
  const digitsNow = value.padEnd(length, ' ').slice(0, length).split('');
  useEffect(() => {
    setPrevDigits((prev) =>
      prev.every((d, i) => d === digitsNow[i]) ? prev : digitsNow,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const usableWidth = available || frameWidth - layout.gutter * 2;
  const cellW = Math.max(32, Math.min(48, (usableWidth - (length - 1) * CELL_GAP) / length));
  const rowWidth = length * cellW + (length - 1) * CELL_GAP;
  const activeIndex = Math.min(value.length, length - 1);
  const showRing = focused && !verified && !error;
  const [cascade, setCascade] = useState(false);
  const prevLen = useRef(value.length);
  useEffect(() => { setCascade(value.length - prevLen.current > 1); prevLen.current = value.length; }, [value.length]);

  const ringX = useSharedValue(activeIndex * (cellW + CELL_GAP));
  const ringOpacity = useSharedValue(showRing ? 1 : 0);
  const shakeX = useSharedValue(0);
  const halo = useSharedValue(0);
  const breathe = useSharedValue(1);

  useEffect(() => {
    ringX.value = reduceMotion
      ? activeIndex * (cellW + CELL_GAP)
      : withSpring(activeIndex * (cellW + CELL_GAP), motion.spring.snappy);
  }, [activeIndex, cellW, motion.spring.snappy, reduceMotion, ringX]);

  useEffect(() => {
    ringOpacity.value = withTiming(showRing ? 1 : 0, { duration: motion.duration.fast });
  }, [motion.duration.fast, ringOpacity, showRing]);

  useEffect(() => {
    if (!error) return;
    if (reduceMotion) return;
    // Interruptible spring shake: each target inherits velocity, so a
    // second wrong attempt mid-shake never snaps back to a keyframe.
    shakeX.value = withSequence(
      withSpring(-8, motion.spring.pop),
      withSpring(7, motion.spring.pop),
      withSpring(-5, motion.spring.pop),
      withSpring(3, motion.spring.pop),
      withSpring(0, motion.spring.snappy),
    );
  }, [error, motion.spring.pop, motion.spring.snappy, reduceMotion, shakeX]);

  useEffect(() => {
    if (!verified) {
      halo.value = 0;
      return;
    }
    if (reduceMotion) {
      halo.value = 0;
      return;
    }
    halo.value = 0;
    halo.value = withSpring(1, motion.spring.gentle);
  }, [halo, motion.spring.gentle, reduceMotion, verified]);

  useEffect(() => {
    cancelAnimation(breathe);
    if (!verifying || reduceMotion || !appActive) { breathe.value = withTiming(1, { duration: 160 }); return; }
    breathe.value = withRepeat(withSpring(1.018, motion.spring.float), -1, true);
    return () => cancelAnimation(breathe);
  }, [appActive, breathe, motion.spring.float, reduceMotion, verifying]);

  useEffect(() => {
    if (value.length === length) onComplete?.(value);
  }, [length, onComplete, value]);

  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ringX.value }],
    opacity: ringOpacity.value,
  }));

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }, { scale: breathe.value }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: verified ? 0.5 * (1 - halo.value) : 0,
    transform: [{ scale: 0.8 + halo.value * 0.6 }],
  }));

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0 && Math.abs(w - available) > 0.5) setAvailable(w);
      }}
    >
      <Animated.View
        style={[
          {
            width: rowWidth,
            alignSelf: 'center',
            flexDirection: 'row',
            gap: CELL_GAP,
          },
          rowStyle,
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: 0,
              top: -8,
              right: 0,
              bottom: -8,
              borderRadius: radius.lg,
              backgroundColor: colors.successSoft as string,
            },
            haloStyle,
          ]}
        />
        {digits.map((d, i) => {
          const prev = prevDigits[i] ?? '';
          return (
            <OtpCell
              key={i}
              index={i}
              digit={d}
              prevDigit={prev}
              error={!!error}
              verified={!!verified}
              cellW={cellW}
              active={i === activeIndex}
              focused={focused}
              cascade={cascade}
            />
          );
        })}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: 0,
              top: 0,
              width: cellW,
              height: 56,
              borderRadius: radius.md,
              borderWidth: 2,
              borderColor: GOLD,
            },
            ringStyle,
          ]}
        />
      </Animated.View>
      <TextInput
        // @ts-expect-error RN 0.88 TextInput ref typing
        ref={inputRef}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType={Platform.OS === 'web' ? 'default' : 'number-pad'}
        inputMode="numeric"
        textContentType="oneTimeCode"
        autoComplete={Platform.OS === 'web' ? 'one-time-code' : 'sms-otp'}
        maxLength={length}
        autoFocus={autoFocus}
        editable={!disabled && !verified && !verifying}
        testID={testID}
        style={{ position: 'absolute', opacity: 0.01, width: '100%', height: 56 }}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
}
