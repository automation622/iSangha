import { useEffect } from 'react';
import { TextInput, type StyleProp, type TextInputProps, type TextStyle } from 'react-native';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import type { TextProps } from '@isangha/ui';
import { spring } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

/**
 * CountUp — numerals that spring to their value on the UI thread.
 *
 * Renders through an animated TextInput `text` prop so the count never
 * re-renders React per frame. Re-springs when `value` changes (live stats,
 * karma balance). Under Reduce Motion the final value is set instantly.
 * The accessible label always carries the final value, not the animation.
 */
export function CountUp({
  value,
  format,
  prefix = '',
  suffix = '',
  variant = 'numeralM',
  tone,
  style,
  accessibilityLabel,
}: {
  value: number;
  /** Worklet-safe formatter; defaults to rounded integer. */
  format?: (n: number) => string;
  prefix?: string;
  suffix?: string;
  variant?: TextProps['variant'];
  tone?: TextProps['tone'];
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}) {
  const { colors, reduceMotion, type } = useTheme();
  const toneColor =
    tone === 'karma'
      ? (colors.karmaPoints as string)
      : tone === 'accent'
        ? (colors.textAccent as string)
        : tone === 'secondary'
          ? (colors.textSecondary as string)
          : tone === 'immersive'
            ? '#FFFFFF'
            : (colors.text as string);
  const progress = useSharedValue(reduceMotion ? value : 0);

  useEffect(() => {
    progress.value = reduceMotion ? value : withSpring(value, spring.float);
  }, [progress, reduceMotion, value]);

  const animatedProps = useAnimatedProps(() => {
    const n = progress.value;
    const body = format ? format(n) : String(Math.round(n));
    return { text: `${prefix}${body}${suffix}` } as Partial<TextInputProps>;
  });

  const typeStyle = type[variant as keyof typeof type];
  const finalText = `${prefix}${format ? format(value) : String(Math.round(value))}${suffix}`;

  return (
    <AnimatedTextInput
      animatedProps={animatedProps}
      editable={false}
      pointerEvents="none"
      accessibilityLabel={accessibilityLabel ?? finalText}
      accessibilityRole="text"
      defaultValue={finalText}
      style={[
        {
          fontFamily: typeStyle?.fontFamily,
          fontSize: typeStyle?.fontSize,
          lineHeight: typeStyle?.lineHeight,
          letterSpacing: typeStyle?.letterSpacing,
          fontVariant: ['tabular-nums'],
          color: toneColor,
          padding: 0,
          margin: 0,
        },
        style,
      ]}
    />
  );
}

