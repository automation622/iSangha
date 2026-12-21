import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { haptic } from '../haptics';
import { useTheme } from '../theme';

const LABEL_MS = 120;

const VALUE_HINTS: Record<number, string> = {
  0: 'Not yet',
  1: 'A little',
  2: 'Somewhat',
  3: 'Moderately',
  4: 'A lot',
  5: 'Fully',
};

export interface RatingScaleProps {
  label: string;
  description?: string;
  value: number | null;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  lowLabel?: string;
  highLabel?: string;
  color?: string;
  disabled?: boolean;
  testID?: string;
}

function RatingDot({
  n,
  selected,
  isSel,
  fill,
  disabled,
  reduceMotion,
  onPress,
}: {
  n: number;
  selected: boolean;
  isSel: boolean;
  fill: string;
  disabled?: boolean;
  reduceMotion: boolean;
  onPress: () => void;
}) {
  const { colors, scheme, motion } = useTheme();
  const scale = useSharedValue(isSel ? 1.08 : 1);

  useEffect(() => {
    if (reduceMotion) {
      scale.value = isSel ? 1.04 : 1;
      return;
    }
    scale.value = withSpring(isSel ? 1.08 : 1, motion.spring.bouncy);
  }, [isSel, motion.spring.bouncy, reduceMotion, scale]);

  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <PressableScale
      accessibilityRole="radio"
      accessibilityState={{ checked: isSel }}
      accessibilityLabel={`${n} of 5`}
      disabled={disabled}
      haptic="none"
      onPress={onPress}
      style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View
        style={[
          {
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isSel
              ? fill
              : selected
                ? `${fill}2E`
                : (colors.glassFillStrong as string),
            borderWidth: 1,
            borderColor: selected ? fill : (colors.controlBorder as string),
          },
          dotStyle,
        ]}
      >
        <Text
          variant="label"
          style={{
            color: isSel
              ? scheme === 'light'
                ? '#FFFFFF'
                : '#0A0F1E'
              : (colors.textSecondary as string),
          }}
        >
          {String(n)}
        </Text>
      </Animated.View>
    </PressableScale>
  );
}

export function RatingScale({
  label,
  description,
  value,
  onChange,
  min = 0,
  max = 5,
  lowLabel = 'Not yet',
  highLabel = 'Fully',
  color,
  disabled,
  testID,
}: RatingScaleProps) {
  const { colors, reduceMotion } = useTheme();
  const fill = color ?? (colors.karmaUnderstanding as string);
  const nums = useMemo(() => Array.from({ length: max - min + 1 }, (_, i) => min + i), [max, min]);

  const dynamicLabel =
    value != null
      ? VALUE_HINTS[Math.min(max, Math.max(min, value))] ?? `${value} of ${max}`
      : null;

  // Two-layer label crossfade on the UI thread: outgoing fades 120ms,
  // incoming fades 120ms. No setTimeout; layers swap via state only.
  const [layers, setLayers] = useState<{ current: string | null; previous: string | null }>({
    current: dynamicLabel,
    previous: null,
  });
  const currentOpacity = useSharedValue(dynamicLabel ? 1 : 0);
  const previousOpacity = useSharedValue(0);

  useEffect(() => {
    if (layers.current === dynamicLabel) return;
    setLayers((l) => ({ current: dynamicLabel, previous: l.current }));
    if (reduceMotion) {
      currentOpacity.value = dynamicLabel ? 1 : 0;
      previousOpacity.value = 0;
      return;
    }
    previousOpacity.value = 1;
    previousOpacity.value = withTiming(0, {
      duration: LABEL_MS,
      easing: Easing.bezier(0.2, 0, 0, 1),
    });
    currentOpacity.value = 0;
    currentOpacity.value = withTiming(dynamicLabel ? 1 : 0, {
      duration: LABEL_MS,
      easing: Easing.bezier(0.2, 0, 0, 1),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dynamicLabel, reduceMotion]);

  const currentLabelStyle = useAnimatedStyle(() => ({ opacity: currentOpacity.value }));
  const previousLabelStyle = useAnimatedStyle(() => ({ opacity: previousOpacity.value }));

  return (
    <View testID={testID} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text variant="headline">{label}</Text>
      {description ? (
        <Text variant="footnote" tone="secondary">
          {description}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
        {nums.map((n) => {
          const selected = value != null && n <= value;
          const isSel = value === n;
          return (
            <RatingDot
              key={n}
              n={n}
              selected={selected}
              isSel={isSel}
              fill={fill}
              disabled={disabled}
              reduceMotion={reduceMotion}
              onPress={() => {
                haptic('selection');
                onChange(n);
              }}
            />
          );
        })}
      </View>
      <View style={{ minHeight: 22, marginTop: 6, alignItems: 'center', justifyContent: 'center' }}>
        {layers.current || layers.previous ? (
          <>
            {layers.previous ? (
              <Animated.Text
                style={[
                  previousLabelStyle,
                  {
                    fontFamily: 'Barlow_600SemiBold',
                    fontSize: 13,
                    lineHeight: 18,
                    color: colors.textAccent as string,
                    position: 'absolute',
                  },
                ]}
              >
                {layers.previous}
              </Animated.Text>
            ) : null}
            {layers.current ? (
              <Animated.Text style={[currentLabelStyle, {
                fontFamily: 'Barlow_600SemiBold',
                fontSize: 13,
                lineHeight: 18,
                color: colors.textAccent as string,
              }]}>
                {layers.current}
              </Animated.Text>
            ) : null}
          </>
        ) : (
          <Text variant="caption" tone="tertiary">
            {lowLabel} — {highLabel}
          </Text>
        )}
      </View>
    </View>
  );
}