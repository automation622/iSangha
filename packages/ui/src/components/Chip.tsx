import { View, type ViewProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PressableScale } from './PressableScale';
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
  const { colors, radius } = useTheme();
  const text = count != null ? `${label} ${count}` : label;
  const body = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: variant === 'choice' ? 44 : variant === 'tag' ? 26 : 36,
        paddingHorizontal: variant === 'tag' ? 10 : variant === 'choice' ? 16 : 14,
        borderRadius: radius.pill,
        borderWidth: selected && variant === 'choice' ? 1.5 : 1,
        borderColor:
          selected && variant === 'choice'
            ? (colors.accent as string)
            : selected && variant === 'filter'
              ? (colors.accent as string)
              : (colors.separator as string),
        backgroundColor: selected
          ? variant === 'filter'
            ? (colors.accent as string)
            : (colors.accentSoft as string)
          : (colors.glassFillStrong as string),
      }}
    >
      {selected && variant === 'filter' ? (
        <Ionicons name="checkmark" size={16} color={colors.textOnAccent as string} />
      ) : null}
      {selected && variant === 'choice' ? (
        <Ionicons name="checkmark-circle" size={18} color={colors.textAccent as string} />
      ) : null}
      {icon ? (
        <Ionicons
          name={icon}
          size={16}
          color={selected ? (colors.textAccent as string) : (colors.text as string)}
        />
      ) : null}
      <Text
        variant={variant === 'tag' ? 'caption' : 'subhead'}
        style={{
          color:
            selected && variant === 'filter'
              ? (colors.textOnAccent as string)
              : selected
                ? (colors.textAccent as string)
                : (colors.text as string),
        }}
      >
        {text}
      </Text>
    </View>
  );
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={role}
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      haptic="selection"
      scaleTo={0.96}
      style={style}
    >
      {body}
    </PressableScale>
  );
}