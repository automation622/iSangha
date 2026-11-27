import { View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTheme, type CoverMotif, type CoverVariant } from '@isangha/ui';

export const MOTIF_STROKE = 'rgba(255,255,255,0.55)';

export interface CoverArtProps {
  variant: CoverVariant;
  motif?: CoverMotif;
  height?: number;
  radius?: number;
  children?: React.ReactNode;
  style?: ViewProps['style'];
}

const motifByVariant: Record<CoverVariant, CoverMotif> = {
  dawn: 'petals',
  dusk: 'rings',
  ocean: 'waves',
  forest: 'waves',
  lavender: 'rings',
  night: 'orb',
  ember: 'lines',
};

export function coverFor(
  kind: 'program' | 'course' | 'room' | 'post',
  key: string,
): { variant: CoverVariant; motif: CoverMotif } {
  if (kind === 'program') {
    if (key.includes('meditation') || key === 'p1') return { variant: 'ocean', motif: 'waves' };
    if (key.includes('startup') || key === 'p2') return { variant: 'ember', motif: 'lines' };
    if (key.includes('breath') || key === 'p3') return { variant: 'lavender', motif: 'rings' };
    return { variant: 'night', motif: 'orb' };
  }
  if (kind === 'course') {
    if (key.includes('communication') || key === 'c1') return { variant: 'dawn', motif: 'petals' };
    if (key.includes('founder') || key === 'c2') return { variant: 'forest', motif: 'waves' };
    return { variant: 'dusk', motif: 'rings' };
  }
  return { variant: 'night', motif: 'orb' };
}

export function CoverArt({
  variant,
  motif,
  height = 120,
  radius = 0,
  children,
  style,
}: CoverArtProps) {
  const { cover } = useTheme();
  const stops = cover[variant];
  const m = motif ?? motifByVariant[variant];
  return (
    <View style={[{ height, borderRadius: radius, overflow: 'hidden' }, style]} accessible={false}>
      <LinearGradient colors={[...stops]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
        <Svg width="100%" height="100%" viewBox={`0 0 400 ${height}`} preserveAspectRatio="none">
          {m === 'orb' ? <Circle cx="300" cy={height * 0.4} r={height * 0.28} stroke={MOTIF_STROKE} strokeWidth={2} fill="none" /> : null}
          {m === 'waves' ? <Path d={`M0 ${height * 0.55} Q100 ${height * 0.45} 200 ${height * 0.55} T400 ${height * 0.55}`} stroke={MOTIF_STROKE} strokeWidth={2} fill="none" /> : null}
          {m === 'rings' ? <Circle cx="320" cy={height * 0.3} r={height * 0.18} stroke={MOTIF_STROKE} strokeWidth={1.5} fill="none" /> : null}
        </Svg>
        {children}
      </LinearGradient>
    </View>
  );
}