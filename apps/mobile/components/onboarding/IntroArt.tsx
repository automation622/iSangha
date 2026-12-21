import { View } from 'react-native';
import Svg, { Circle, Ellipse, Line } from 'react-native-svg';
import { useTheme } from '../../lib/theme';

export interface IntroArtProps {
  slide: 0 | 1 | 2;
}

/** Presentational art. The surrounding slide owns all motion. */
export function IntroArt({ slide }: IntroArtProps) {
  const { colors } = useTheme();

  const stroke = colors.illustrationStroke as string;
  const fillA = colors.illustrationFillA as string;
  const fillB = colors.illustrationFillB as string;
  const fillC = colors.illustrationFillC as string;
  const accent = colors.accent as string;

  return (
    <View
      style={{ width: 240, height: 240, alignItems: 'center', justifyContent: 'center' }}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={240} height={240} viewBox="0 0 240 240">
        {slide === 0 ? (
          <>
            <Circle cx={120} cy={120} r={72} fill={fillC} fillOpacity={0.35} />
            <Circle cx={120} cy={120} r={56} fill="none" stroke={accent} strokeWidth={2} strokeOpacity={0.35} />
            <Circle cx={120} cy={120} r={80} fill="none" stroke={stroke} strokeWidth={1.5} strokeOpacity={0.4} />
          </>
        ) : null}
        {slide === 1 ? (
          <>
            <Circle cx={120} cy={120} r={58} fill="none" stroke={stroke} strokeWidth={1.5} strokeOpacity={0.35} />
            {[
              [120, 52],
              [178, 98],
              [158, 162],
              [82, 162],
            ].map(([cx, cy], i) => (
              <Circle key={i} cx={cx} cy={cy} r={22} fill={i % 2 === 0 ? fillA : fillB} fillOpacity={0.85} />
            ))}
          </>
        ) : null}
        {slide === 2 ? (
          <>
            <Ellipse
              cx={120}
              cy={120}
              rx={78}
              ry={42}
              fill="none"
              stroke={stroke}
              strokeWidth={1.5}
              strokeOpacity={0.45}
              transform="rotate(-28 120 120)"
            />
            <Ellipse
              cx={120}
              cy={120}
              rx={78}
              ry={42}
              fill="none"
              stroke={accent}
              strokeWidth={2}
              strokeOpacity={0.55}
              transform="rotate(32 120 120)"
            />
            <Circle cx={120} cy={120} r={10} fill={accent} fillOpacity={0.9} />
            <Line x1={98} y1={108} x2={142} y2={132} stroke={stroke} strokeWidth={1} strokeOpacity={0.3} />
          </>
        ) : null}
      </Svg>
      <View style={{ position: 'absolute', width: 240, height: 240 }} />
    </View>
  );
}