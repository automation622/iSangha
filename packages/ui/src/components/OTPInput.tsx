import { useEffect, useRef, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text } from './Text';
import { useFrame } from '../theme/FrameContext';
import { useTheme } from '../theme';

const CHECK_LENGTH = 22;
const CELL_GAP = 8;
const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  onComplete?: (code: string) => void;
  error?: boolean;
  verified?: boolean;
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
}: {
  digit: string;
  error: boolean;
  verified: boolean;
  index: number;
  cellW: number;
  prevDigit: string;
}) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const digitScale = useSharedValue(1);
  const draw = useSharedValue(verified ? 1 : 0);

  useEffect(() => {
    if (!digit.trim() || digit === prevDigit) return;
    if (reduceMotion) return;
    digitScale.value = 0.7;
    digitScale.value = withSequence(
      withSpring(1.08, motion.spring.bouncy),
      withSpring(1, motion.spring.bouncy),
    );
  }, [digit, digitScale, motion.spring.bouncy, prevDigit, reduceMotion]);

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

  const digitStyle = useAnimatedStyle(() => ({
    transform: [{ scale: digitScale.value }],
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - draw.value),
  }));

  const showCheck = verified;
  const showDigit = digit.trim() && !showCheck;

  return (
    <Animated.View
      style={{
        width: cellW,
        height: 56,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: error
          ? (colors.danger as string)
          : verified
            ? (colors.success as string)
            : (colors.controlBorder as string),
        backgroundColor: verified
          ? (colors.successSoft as string)
          : (colors.glassFillStrong as string),
        alignItems: 'center',
        justifyContent: 'center',
      }}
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
      {showDigit ? (
        <Animated.View style={digitStyle}>
          <Text variant="numeralM">{digit}</Text>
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
  disabled,
  autoFocus = true,
  accessibilityLabel = 'Verification code',
  testID,
}: OTPInputProps) {
  const { colors, layout, motion, radius, reduceMotion } = useTheme();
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

  const ringX = useSharedValue(activeIndex * (cellW + CELL_GAP));
  const ringOpacity = useSharedValue(showRing ? 1 : 0);
  const shakeX = useSharedValue(0);
  const halo = useSharedValue(0);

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
    shakeX.value = withSequence(
      withTiming(-8, { duration: 55 }),
      withTiming(7, { duration: 55 }),
      withTiming(-5, { duration: 55 }),
      withTiming(3, { duration: 55 }),
      withTiming(0, { duration: 100 }),
    );
  }, [error, reduceMotion, shakeX]);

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
    halo.value = withTiming(1, { duration: 420, easing: Easing.out(Easing.quad) });
  }, [halo, reduceMotion, verified]);

  useEffect(() => {
    if (value.length === length) onComplete?.(value);
  }, [length, onComplete, value]);

  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: ringX.value }],
    opacity: ringOpacity.value,
  }));

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: verified ? 0.5 * (1 - halo.value) : 0,
    transform: [{ scale: 0.8 + halo.value * 0.6 }],
  }));

  return (
    <View
      testID={testID}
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
              borderColor: colors.accent as string,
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
        editable={!disabled && !verified}
        style={{ position: 'absolute', opacity: 0.01, width: '100%', height: 56 }}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
}
