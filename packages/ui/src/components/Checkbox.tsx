import { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  interpolateColor,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { useTheme } from '../theme';
import { bezierEasing } from '../theme/tokens';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  testID?: string;
}

const AnimatedPath = Animated.createAnimatedComponent(Path);
// Check path in a 24x24 box: M5 12.5 L10 17.5 L19 7, length ~= 20.9.
const CHECK_LENGTH = 21;

export function Checkbox({ checked, onChange, label, description, disabled, testID }: CheckboxProps) {
  const { colors, motion, reduceMotion } = useTheme();
  const progress = useSharedValue(checked ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? checked
        ? 1
        : 0
      : withTiming(checked ? 1 : 0, {
          duration: motion.duration.fast,
          easing: bezierEasing('standard'),
        });
  }, [checked, motion.duration.fast, progress, reduceMotion]);

  const boxStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.controlBorder as string, colors.accent as string],
    ),
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['transparent', colors.accent as string],
    ),
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - progress.value),
  }));

  return (
    <PressableScale
      testID={testID}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked, disabled: !!disabled }}
      style={{ minHeight: 44, flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8, opacity: disabled ? 0.45 : 1 }}
    >
      <Animated.View
        style={[
          {
            width: 24,
            height: 24,
            borderRadius: 7,
            borderWidth: 1.5,
            alignItems: 'center',
            justifyContent: 'center',
          },
          boxStyle,
        ]}
      >
        <Svg width={16} height={16} viewBox="0 0 24 24">
          <AnimatedPath
            d="M5 12.5 L10 17.5 L19 7"
            stroke={colors.textOnAccent as string}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={`${CHECK_LENGTH} ${CHECK_LENGTH}`}
            animatedProps={checkProps}
          />
        </Svg>
      </Animated.View>
      <View style={{ flex: 1 }}>
        <Text variant="callout">{label}</Text>
        {description ? (
          <Text variant="footnote" tone="secondary">
            {description}
          </Text>
        ) : null}
      </View>
    </PressableScale>
  );
}
