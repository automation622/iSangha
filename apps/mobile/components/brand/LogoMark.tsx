import { useId, type ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { GlassSurface, PressableScale } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export interface LogoMarkProps {
  size?: number;
  variant?: 'plain' | 'glass' | 'onDark' | 'splash';
  accessibilityLabel?: string;
  style?: ViewStyle;
  onLongPress?: () => void;
}

/**
 * Vector lotus mark: five gradient petals (accent -> teal -> lavender)
 * with a gold heart dot. Transparent background, no disc, no raster
 * edge — crisp 16-132px on light, dark, and cinematic imagery.
 */
function MarkGlyph({ size, accessibilityLabel }: { size: number; accessibilityLabel: string }) {
  const { colors } = useTheme();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const petals = [
    { d: 'M50 12 C58 26 58 42 50 54 C42 42 42 26 50 12 Z', fill: `url(#c${uid})`, opacity: 1 },
    { d: 'M28 24 C40 30 47 42 47 56 C34 52 27 40 28 24 Z', fill: `url(#l${uid})`, opacity: 0.92 },
    { d: 'M72 24 C60 30 53 42 53 56 C66 52 73 40 72 24 Z', fill: `url(#r${uid})`, opacity: 0.92 },
    { d: 'M12 44 C26 44 38 52 44 64 C30 64 18 57 12 44 Z', fill: colors.illustrationFillB as string, opacity: 0.75 },
    { d: 'M88 44 C74 44 62 52 56 64 C70 64 82 57 88 44 Z', fill: colors.illustrationFillB as string, opacity: 0.75 },
    { d: 'M22 70 C36 80 64 80 78 70 C70 86 30 86 22 70 Z', fill: `url(#b${uid})`, opacity: 0.95 },
  ];
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
    >
      <Defs>
        <LinearGradient id={`c${uid}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7FB2FF" />
          <Stop offset="0.55" stopColor={colors.accent as string} />
          <Stop offset="1" stopColor="#2DD4BF" />
        </LinearGradient>
        <LinearGradient id={`l${uid}`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors.illustrationFillB as string} />
          <Stop offset="1" stopColor={colors.accent as string} />
        </LinearGradient>
        <LinearGradient id={`r${uid}`} x1="1" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#2DD4BF" />
          <Stop offset="1" stopColor={colors.accent as string} />
        </LinearGradient>
        <LinearGradient id={`b${uid}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={colors.accent as string} />
          <Stop offset="0.5" stopColor="#2DD4BF" />
          <Stop offset="1" stopColor={colors.illustrationFillB as string} />
        </LinearGradient>
      </Defs>
      {petals.map((p, i) => (
        <Path key={i} d={p.d} fill={p.fill} opacity={p.opacity} />
      ))}
      <Circle cx="50" cy="60" r="4.5" fill="#C9A227" />
    </Svg>
  );
}

export function LogoMark({
  size = 40,
  variant = 'plain',
  accessibilityLabel = 'iSangha',
  style,
  onLongPress,
}: LogoMarkProps) {
  const glyph = <MarkGlyph size={size} accessibilityLabel={accessibilityLabel} />;
  let mark: ReactNode;
  if (variant === 'glass') {
    mark = (
      <GlassSurface level="strong" radius="pill" padding={2} style={style}>
        <View style={{ padding: 6 }}>{glyph}</View>
      </GlassSurface>
    );
  } else if (variant === 'onDark' || variant === 'splash') {
    // No disc: petals float directly on cinematic navy.
    mark = (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        {glyph}
      </View>
    );
  } else {
    mark = <View style={[{ width: size, height: size }, style]}>{glyph}</View>;
  }
  if (!onLongPress) return mark;
  return (
    <PressableScale
      scaleTo={0.97}
      haptic="none"
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}, long press for demo menu`}
      accessibilityHint="Opens the demo menu"
      delayLongPress={450}
    >
      {mark}
    </PressableScale>
  );
}
