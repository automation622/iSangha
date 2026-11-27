import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { useTheme } from '../theme';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  testID?: string;
}

export function Checkbox({ checked, onChange, label, description, disabled, testID }: CheckboxProps) {
  const { colors } = useTheme();
  return (
    <PressableScale
      testID={testID}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      style={{ minHeight: 44, flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8 }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 7,
          borderWidth: 1.5,
          borderColor: colors.controlBorder as string,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: checked ? (colors.accent as string) : 'transparent',
        }}
      >
        {checked ? <Ionicons name="checkmark" size={16} color={colors.textOnAccent as string} /> : null}
      </View>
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