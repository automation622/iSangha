import { useEffect, useState } from 'react';
import { View, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { LiquidRim } from './LiquidGlass';
import { Text } from './Text';
import { useTheme } from '../theme';
import type { IconName } from '../theme/types';

export interface ChipProps {
  label: string;
  onPress?: () => void;
  selected?: boolean;
  variant?: 'filter' | 'choice' | 'tag';
  tone?: 'accent' | 'neutral';
  icon?: IconName;
  count?: number;
  role?: 'button' | 'radio' | 'checkbox';
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: ViewProps['style'];
}

const AnimatedText = Animated.createAnimatedComponent(Text);

export function Chip({
  label,
  onPress,
  selected,
  variant = 'filter',
  icon,
  count,
  role = 'button',
  disabled,
  accessibilityLabel,
  testID,
  style,
}: ChipProps) {
  const { colors, motion, radius, reduceMotion } = useTheme();
  const [pressed, setPressed] = useState(false);
  const text = count != null ? `${label} ${count}` : label;

  // 160ms colour crossfade between unselected/selected surfaces.
  const progress = useSharedValue(selected ? 1 : 0);
  // Checkmark slot is always reserved; only opacity/scale animate, so
  // selecting a chip never shifts its neighbours.
  const checkScale = useSharedValue(selected ? 1 : 0.5);
  const checkOpacity = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = selected ? 1 : 0;
      checkScale.value = selected ? 1 : 0.5;
      checkOpacity.value = selected ? 1 : 0;
      return;
    }
    progress.value = withTiming(selected ? 1 : 0, { duration: 160 });
    checkScale.value = withSpring(selected ? 1 : 0.5, motion.spring.bouncy);
    checkOpacity.value = withTiming(selected ? 1 : 0, { duration: 160 });
  }, [checkOpacity, checkScale, motion.spring.bouncy, progress, reduceMotion, selected]);

  // Gold is the selected accent across the dark-glass system; navy text
  // on gold keeps contrast high in both schemes.
  const GOLD = colors.donationSolid as string;
  const GOLD_SOFT = 'rgba(201,162,39,0.16)';
  const GOLD_TEXT = colors.goldText as string;
  const selectedBg = variant === 'filter' ? GOLD : GOLD_SOFT;
  const selectedBorder =
    variant === 'choice' || variant === 'filter' ? GOLD : (colors.separator as string);
  const selectedText = variant === 'filter' ? '#0A0F1E' : GOLD_TEXT;

  const bodyStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.glassFillStrong as string, selectedBg],
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.separator as string, selectedBorder],
    ),
  }));

  const textStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, [0, 1], [colors.text as string, selectedText]),
  }));

  const checkStyle = useAnimatedStyle(() => ({
    opacity: checkOpacity.value,
    transform: [{ scale: checkScale.value }],
  }));

  const checkSize = variant === 'choice' ? 18 : 14;
  const showCheckSlot = variant === 'filter' || variant === 'choice';

  const body = (
    <Animated.View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          minHeight: variant === 'choice' ? 44 : variant === 'tag' && !onPress ? 28 : 40,
          opacity: disabled ? 0.45 : 1,
          paddingHorizontal: variant === 'tag' ? 10 : 12,
          borderRadius: radius.pill,
          borderWidth: variant === 'choice' ? 1.5 : 1,
        },
        bodyStyle,
      ]}
    >
      {selected ? (
        <LiquidRim radius={radius.pill} strength={0.8} pressed={pressed} />
      ) : null}
      {showCheckSlot ? (
        <View
          style={{
            width: checkSize,
            height: checkSize,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Animated.View style={checkStyle}>
            <Ionicons
              name={variant === 'choice' ? 'checkmark-circle' : 'checkmark'}
              size={checkSize}
              color={variant === 'filter' ? (colors.onDonation as string) : (colors.goldText as string)}
            />
          </Animated.View>
        </View>
      ) : null}
      {icon ? (
        <Ionicons
          name={icon}
          size={16}
          color={
            selected && variant === 'filter'
              ? '#0A0F1E'
              : selected
                ? (colors.goldText as string)
                : (colors.text as string)
          }
        />
      ) : null}
      <AnimatedText variant={variant === 'tag' ? 'caption' : 'subhead'} style={textStyle}>
        {text}
      </AnimatedText>
    </Animated.View>
  );
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <PressableScale
      elastic={!!selected}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={role}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      haptic="selection"
      scaleTo={0.96}
      hitSlop={variant === 'tag' ? 10 : 4}
      style={[{ minHeight: 44, justifyContent: 'center' }, style]}
    >
      {body}
    </PressableScale>
  );
}
