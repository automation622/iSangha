import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import type { IconName } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export interface BadgeArtProps {
  icon: IconName;
  earned: boolean;
  size?: number;
}

export function BadgeArt({ icon, earned, size = 64 }: BadgeArtProps) {
  const { colors, radius } = useTheme();
  const r = size / 2;

  if (!earned) {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius.pill,
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: colors.controlBorder as string,
          backgroundColor: colors.controlTrack as string,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={28} color={colors.textTertiary as string} />
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id="badgeGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.accent as string} />
            <Stop offset="1" stopColor={colors.illustrationFillB as string} />
          </LinearGradient>
        </Defs>
        <Circle cx={r} cy={r} r={r - 1} fill="url(#badgeGrad)" stroke={colors.textOnAccent as string} strokeWidth={2} />
      </Svg>
      <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={28} color={colors.textOnAccent as string} />
      </View>
    </View>
  );
}