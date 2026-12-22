import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableScale } from './PressableScale';
import { Text } from './Text';
import { useTheme } from '../theme';
import type { IconName } from '../theme/types';

export interface IconButtonProps {
  icon: IconName;
  accessibilityLabel: string;
  onPress?: () => void;
  size?: 32 | 40 | 56 | 72;
  variant?: 'glass' | 'solid' | 'ghost' | 'danger' | 'immersive';
  active?: boolean;
  activeIcon?: IconName;
  badge?: boolean | number;
  label?: string;
  disabled?: boolean;
  haptic?: 'light' | 'medium' | 'none';
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  size = 40,
  variant = 'glass',
  active,
  activeIcon,
  badge,
  label,
  disabled,
  haptic: hp = 'light',
  testID,
  style,
}: IconButtonProps) {
  const { colors, radius, immersive, elevation } = useTheme();
  const iconSize = size <= 32 ? 16 : size <= 40 ? 20 : size <= 56 ? 24 : 28;
  const glyph = active && activeIcon ? activeIcon : icon;
  const hit = Math.max(44, size);
  const visual = (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor:
          variant === 'ghost'
            ? 'transparent'
            : variant === 'solid'
              ? undefined
              : variant === 'danger'
                ? (colors.dangerSolid as string)
                : variant === 'immersive'
                  ? active
                    ? (immersive.controlActive as string)
                    : (immersive.control as string)
                  : (colors.glassFillStrong as string),
        borderWidth: variant === 'glass' || variant === 'immersive' ? 1 : 0,
        borderColor:
          variant === 'immersive' ? (immersive.border as string) : (colors.glassBorder as string),
        overflow: 'hidden',
        opacity: disabled ? 0.55 : 1,
        boxShadow: variant === 'glass' ? (elevation.e1 as unknown as string) : undefined,
      }}
    >
      {variant === 'solid' ? (
        <LinearGradient
          colors={[colors.accentGradientTop as string, colors.accentGradientBottom as string]}
          style={{ position: 'absolute', inset: 0 }}
        />
      ) : null}
      <Ionicons
        name={glyph}
        size={iconSize}
        color={
          variant === 'solid' || variant === 'danger'
            ? (colors.textOnAccent as string)
            : variant === 'immersive'
              ? active
                ? (immersive.controlActiveIcon as string)
                : (immersive.text as string)
              : (colors.text as string)
        }
      />
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: typeof badge === 'number' ? 18 : 8,
            height: typeof badge === 'number' ? 18 : 8,
            borderRadius: 9,
            backgroundColor: colors.accent as string,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: colors.glassChromeSolid as string,
          }}
        >
          {typeof badge === 'number' ? (
            <Text variant="caption" style={{ color: colors.textOnAccent as string, fontSize: 12 }}>
              {String(badge)}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
  return (
    <View style={[{ alignItems: 'center' }, style]}>
      <PressableScale
        disabled={disabled}
        onPress={onPress}
        haptic={hp === 'none' ? 'none' : hp}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: !!active, disabled: !!disabled }}
        testID={testID}
        scaleTo={0.92}
        style={{
          width: hit,
          height: hit,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: radius.pill,
        }}
      >
        {visual}
      </PressableScale>
      {label ? (
        <Text variant="caption" tone={variant === 'immersive' ? 'immersive' : 'secondary'} style={{ marginTop: 6 }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}