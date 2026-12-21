import { useEffect, useRef, useState } from 'react';
import { Platform, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text } from './Text';
import { useFrame } from '../theme/FrameContext';
import { useTheme } from '../theme';
import { bezierEasing } from '../theme/tokens';

const AnimatedView = Animated.View;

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
  active,
  error,
  verified,
  cellW,
  prevDigit,
}: {
  digit: string;
  active: boolean;
  error: boolean;
  verified: boolean;
  cellW: number;
  prevDigit: string;
}) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const borderW = useSharedValue(active || error || verified ? 2 : 1);
  const shakeX = useSharedValue(0);
  const digitScale = useSharedValue(1);
  const checkScale = useSharedValue(verified ? 1 : 0.6);
  const checkOpacity = useSharedValue(verified ? 1 : 0);

  useEffect(() => {
    borderW.value = reduceMotion
      ? active || error || verified
        ? 2
        : 1
      : withTiming(active || error || verified ? 2 : 1, {
          duration: motion.duration.fast,
          easing: bezierEasing('standard'),
        });
  }, [active, borderW, error, motion.duration.fast, motion.easing.standard, reduceMotion, verified]);

  useEffect(() => {
    if (!error) return;
    if (reduceMotion) return;
    shakeX.value = withSequence(
      withTiming(-6, { duration: 47 }),
      withTiming(6, { duration: 47 }),
      withTiming(-4, { duration: 47 }),
      withTiming(4, { duration: 47 }),
      withTiming(0, { duration: 92 }),
    );
  }, [error, reduceMotion, shakeX]);

  useEffect(() => {
    if (!digit.trim() || digit === prevDigit) return;
    if (reduceMotion) return;
    digitScale.value = withSequence(
      withSpring(1.08, { damping: 18, stiffness: 300 }),
      withSpring(1, { damping: 18, stiffness: 300 }),
    );
  }, [digit, digitScale, prevDigit, reduceMotion]);

  useEffect(() => {
    if (!verified) return;
    if (reduceMotion) {
      checkScale.value = 1;
      checkOpacity.value = 1;
      return;
    }
    checkScale.value = withSpring(1, motion.spring.snappy);
    checkOpacity.value = withTiming(1, { duration: motion.duration.base });
  }, [checkOpacity, checkScale, motion.duration.base, motion.spring.snappy, reduceMotion, verified]);

  const shellStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
    borderWidth: borderW.value,
  }));

  const digitStyle = useAnimatedStyle(() => ({
    transform: [{ scale: digitScale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: checkOpacity.value,
    transform: [{ scale: checkScale.value }],
  }));

  const borderColor = error
    ? (colors.danger as string)
    : verified
      ? (colors.success as string)
      : active
        ? (colors.accent as string)
        : (colors.controlBorder as string);

  const showCheck = verified && !digit.trim();
  const showDigit = digit.trim() && !showCheck;

  return (
    <AnimatedView
      style={[
        {
          width: cellW,
          height: 56,
          borderRadius: radius.md,
          borderColor,
          backgroundColor: verified
            ? (colors.successSoft as string)
            : (colors.glassFillStrong as string),
          alignItems: 'center',
          justifyContent: 'center',
        },
        shellStyle,
      ]}
    >
      {showCheck ? (
        <AnimatedView style={checkStyle}>
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path
              d="M5 13l4 4L19 7"
              stroke={colors.success as string}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </AnimatedView>
      ) : null}
      {showDigit ? (
        <AnimatedView style={digitStyle}>
          <Text variant="numeralM">{digit}</Text>
        </AnimatedView>
      ) : null}
    </AnimatedView>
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
  const { layout } = useTheme();
  const { width: frameWidth } = useFrame();
  const inputRef = useRef<TextInput | null>(null);
  const [focused, setFocused] = useState(autoFocus);
  const prevDigits = useRef<string[]>(Array(length).fill(''));
  const cellW = Math.min(48, (frameWidth - layout.gutter * 2 - 5 * 8) / length);

  useEffect(() => {
    if (value.length === length) onComplete?.(value);
  }, [length, onComplete, value]);

  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  return (
    <View testID={testID} accessibilityLabel={accessibilityLabel}>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}>
        {digits.map((d, i) => {
          const active = focused && i === value.length && !verified;
          const prev = prevDigits.current[i] ?? '';
          prevDigits.current[i] = d;
          return (
            <OtpCell
              key={i}
              digit={d}
              prevDigit={prev}
              active={active}
              error={!!error}
              verified={!!verified}
              cellW={cellW}
            />
          );
        })}
      </View>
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