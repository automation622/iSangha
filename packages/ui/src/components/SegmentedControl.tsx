import { useState } from 'react';
import { LayoutChangeEvent, View, type ViewProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { haptic } from '../haptics';
import { useTheme } from '../theme';
import type { IconName } from '../theme/types';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
  badge?: number;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  variant?: 'glass' | 'immersive';
  testID?: string;
  style?: ViewProps['style'];
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  size = 'md',
  fullWidth = true,
  testID,
  style,
}: SegmentedControlProps<T>) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const [width, setWidth] = useState(0);
  const index = options.findIndex((o) => o.value === value);
  const thumbX = useSharedValue(0);
  const thumbW = useSharedValue(0);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setWidth(w);
    const itemW = w / options.length;
    thumbW.value = itemW - 8;
    thumbX.value = index * itemW + 4;
  };

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
    width: thumbW.value,
  }));

  const select = (v: T, i: number) => {
    haptic('selection');
    onChange(v);
    if (width > 0) {
      const itemW = width / options.length;
      thumbX.value = reduceMotion
        ? i * itemW + 4
        : withSpring(i * itemW + 4, motion.spring.snappy);
    }
  };

  const h = size === 'sm' ? 36 : 44;
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onLayout={onLayout}
      style={[
        {
          flexDirection: 'row',
          backgroundColor: colors.controlTrack as string,
          borderRadius: radius.pill,
          padding: 4,
          minHeight: h,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: 'absolute',
            top: 4,
            bottom: 4,
            borderRadius: radius.pill,
            backgroundColor: colors.glassFillStrong as string,
          },
          thumbStyle,
        ]}
      />
      {options.map((opt, i) => {
        const selected = opt.value === value;
        return (
          <PressableScale
            key={opt.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => select(opt.value, i)}
            haptic="none"
            style={{ flex: fullWidth ? 1 : undefined, minWidth: 72, minHeight: h - 8, justifyContent: 'center', alignItems: 'center' }}
          >
            <Text variant="subhead" tone={selected ? 'primary' : 'secondary'}>
              {opt.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}