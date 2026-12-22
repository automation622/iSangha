import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, View, type ViewProps } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { haptic } from '../haptics';
import { useTheme } from '../theme';
import { bezierEasing } from '../theme/tokens';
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

const TRACK_PADDING = 4;

const AnimatedText = Animated.createAnimatedComponent(Text);

/** Label whose colour crossfades over `duration.fast` (160ms) on selection. */
function SegmentLabel({ label, selected }: { label: string; selected: boolean }) {
  const { colors, motion, reduceMotion } = useTheme();
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withTiming(selected ? 1 : 0, {
          duration: motion.duration.fast,
          easing: bezierEasing('standard'),
        });
  }, [motion.duration.fast, progress, reduceMotion, selected]);

  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, [0, 1], [
      colors.textSecondary as string,
      colors.text as string,
    ]),
  }));

  return (
    <AnimatedText variant="subhead" style={labelStyle}>
      {label}
    </AnimatedText>
  );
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
  const [trackWidth, setTrackWidth] = useState(0);
  const measuredWidth = useRef(0);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  // Options are equal-width (flex: 1), so one measured track width fixes the
  // thumb width statically; only translateX ever animates.
  const optionWidth =
    trackWidth > 0 && options.length > 0
      ? (trackWidth - TRACK_PADDING * 2) / options.length
      : 0;
  const targetX = index * optionWidth;
  const thumbX = useSharedValue(0);

  // The thumb follows the controlled value, so external value changes animate
  // too, not just presses. On a resize/rotation `onLayout` below has already
  // snapped thumbX to the recomputed target, so this spring starts and ends
  // at the same place — the thumb stays under the selection, no slide.
  useEffect(() => {
    if (optionWidth <= 0) return;
    thumbX.value = reduceMotion ? targetX : withSpring(targetX, motion.spring.snappy);
  }, [motion.spring.snappy, optionWidth, reduceMotion, targetX, thumbX]);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - measuredWidth.current) < 0.5) return;
    measuredWidth.current = w;
    setTrackWidth(w);
    if (options.length > 0) {
      // Recompute position for the new geometry without animation.
      thumbX.value = index * ((w - TRACK_PADDING * 2) / options.length);
    }
  };

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: thumbX.value }],
  }));

  const select = (v: T) => {
    haptic('selection');
    onChange(v);
  };

  // Track height includes TRACK_PADDING on both sides; options themselves
  // must stay >=44pt touch targets (sm: 44, md: 48).
  const h = size === 'sm' ? 52 : 56;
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
          padding: TRACK_PADDING,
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
            left: TRACK_PADDING,
            top: TRACK_PADDING,
            bottom: TRACK_PADDING,
            width: optionWidth,
            borderRadius: radius.pill,
            backgroundColor: colors.glassFillStrong as string,
          },
          thumbStyle,
        ]}
      />
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <PressableScale
            key={opt.value}
            testID={testID ? `${testID}-${opt.value}` : undefined}
            accessibilityRole="tab"
            accessibilityLabel={opt.label}
            accessibilityState={{ selected }}
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => select(opt.value)}
            haptic="none"
            style={{ flex: 1, minWidth: 72, minHeight: h - 8, justifyContent: 'center', alignItems: 'center' }}
          >
            <SegmentLabel label={opt.label} selected={selected} />
          </PressableScale>
        );
      })}
    </View>
  );
}
