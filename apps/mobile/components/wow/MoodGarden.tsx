import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { GlassCard, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

type CheckIn = { mood: string; createdAt: string };

const MOOD_COLOR: Record<string, string> = {
  good: '#F2C14E', okay: '#7FB2F0', low: '#8E5EA2',
  Grateful: '#F2C14E', Calm: '#3FA7A0', Hopeful: '#7FB2F0', Tender: '#E88CA0',
  Anxious: '#F2A65A', Heavy: '#8E5EA2', Joyful: '#FFD166',
};

/**
 * Mood garden: every check-in and practice day grows a flower.
 * No scores, no guilt — gaps are soil, not failure.
 */
export function MoodGarden({ checkIns, streak, sessions }: { checkIns: CheckIn[]; streak: number; sessions: number }) {
  const { reduceMotion } = useTheme();
  const blooms = Math.min(14, Math.max(checkIns.length, Math.min(sessions, 10)));
  const flowers = Array.from({ length: Math.max(blooms, 3) }, (_, i) => {
    const mood = checkIns[i % Math.max(checkIns.length, 1)]?.mood ?? 'Calm';
    const x = 24 + i * 24;
    const h = 34 + ((i * 37) % 44) + Math.min(streak * 2, 16);
    const grown = i < blooms;
    return { x, h, color: MOOD_COLOR[mood] ?? '#7FB2F0', grown, key: i };
  });
  return (
    <Animated.View entering={reduceMotion ? undefined : FadeInUp.springify().damping(18).stiffness(160)}>
      <GlassCard>
        <View style={{ gap: 4 }}>
          <Text variant="overline" tone="accent">Your mood garden</Text>
          <Text variant="title3">{blooms > 0 ? `${blooms} blooms and growing` : 'Seeds are planted'}</Text>
          <Text variant="footnote" tone="secondary">
            {streak > 0 ? `${streak}-day streak · ` : ''}{sessions} sessions · every check-in grows a flower. Rest days are soil.
          </Text>
        </View>
        <Svg width="100%" height={130} viewBox="0 0 360 130" accessibilityLabel={`Mood garden with ${blooms} blooms`}>
          <Ellipse cx={180} cy={122} rx={176} ry={14} fill="rgba(18,107,67,0.28)" />
          <Circle cx={322} cy={26} r={16} fill="#F2D492" opacity={0.9} />
          {flowers.map((f) => (
            <Path key={`s${f.key}`} d={`M${f.x} 122 C ${f.x - 6} ${122 - f.h / 2}, ${f.x + 6} ${122 - f.h / 2}, ${f.x} ${122 - f.h}`} stroke="#126B43" strokeWidth={3} fill="none" strokeLinecap="round" opacity={f.grown ? 1 : 0.35} />
          ))}
          {flowers.map((f) =>
            f.grown ? (
              <Circle key={`c${f.key}`} cx={f.x} cy={122 - f.h} r={9} fill={f.color} opacity={0.95} />
            ) : (
              <Circle key={`c${f.key}`} cx={f.x} cy={122 - f.h} r={4} fill="#126B43" opacity={0.4} />
            ),
          )}
          {flowers.filter((f) => f.grown).map((f) => (
            <Circle key={`p${f.key}`} cx={f.x} cy={122 - f.h} r={3.5} fill="#FFF7E0" />
          ))}
        </Svg>
      </GlassCard>
    </Animated.View>
  );
}
