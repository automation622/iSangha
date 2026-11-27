import { Switch as RNSwitch, View } from 'react-native';
import { useTheme } from '../theme';

export interface SwitchProps {
  value: boolean;
  onValueChange: (v: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
  testID?: string;
}

export function Switch({ value, onValueChange, accessibilityLabel, disabled, testID }: SwitchProps) {
  const { colors } = useTheme();
  return (
    <View testID={testID}>
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        accessibilityLabel={accessibilityLabel}
        disabled={disabled}
        trackColor={{ false: colors.controlBorder as string, true: colors.accent as string }}
        thumbColor="#FFFFFF"
        ios_backgroundColor={colors.controlBorder as string}
      />
    </View>
  );
}