import { View } from 'react-native';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { haptic } from '../haptics';
import { useTheme } from '../theme';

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
  const { colors, scheme } = useTheme();
  const fill = color ?? (colors.karmaUnderstanding as string);
  const nums = Array.from({ length: max - min + 1 }, (_, i) => min + i);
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
            <PressableScale
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSel }}
              accessibilityLabel={`${n} of ${max}`}
              disabled={disabled}
              haptic="selection"
              onPress={() => {
                haptic('selection');
                onChange(n);
              }}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
            >
              <View
                style={{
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
                }}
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
              </View>
            </PressableScale>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
        <Text variant="caption" tone="tertiary">
          {lowLabel}
        </Text>
        <Text variant="caption" tone="tertiary">
          {highLabel}
        </Text>
      </View>
    </View>
  );
}