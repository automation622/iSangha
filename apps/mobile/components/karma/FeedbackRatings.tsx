import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { karmaDimensions, karmaDimensionDescriptions, karmaDimensionLabels } from '@isangha/design-tokens';
import type { KarmaDimension } from '@isangha/design-tokens';
import { Divider, GlassCard, RatingScale } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { karmaDimensionColor } from './karmaTheme';

type Scores = Record<KarmaDimension, number | null>;

type Props = {
  scores: Scores;
  onChange: (dimension: KarmaDimension, value: number) => void;
};

const STAGGER_MS = 40;
const STAGGER_MAX = 6;

export function FeedbackRatings({ scores, onChange }: Props) {
  const { colors, motion, reduceMotion } = useTheme();
  return (
    <GlassCard>
      {karmaDimensions.map((d, i) => (
        <Animated.View
          key={d}
          entering={
            reduceMotion
              ? undefined
              : FadeInDown.delay(Math.min(i, STAGGER_MAX - 1) * STAGGER_MS)
                  .springify()
                  .damping(motion.spring.snappy.damping)
                  .stiffness(motion.spring.snappy.stiffness)
          }
        >
          {i > 0 ? <Divider style={{ marginVertical: 20 }} /> : null}
          <RatingScale
            label={karmaDimensionLabels[d]}
            description={karmaDimensionDescriptions[d]}
            value={scores[d]}
            onChange={(v) => onChange(d, v)}
            color={karmaDimensionColor(colors, d)}
          />
        </Animated.View>
      ))}
    </GlassCard>
  );
}

export function unratedKarma(): Scores {
  return {
    understanding: null,
    expressive: null,
    participation: null,
    effort: null,
    awareness: null,
  };
}

export function allRated(scores: Scores): boolean {
  return karmaDimensions.every((d) => scores[d] != null);
}

export function toSubmitScores(scores: Scores): Record<KarmaDimension, number> {
  return {
    understanding: scores.understanding ?? 0,
    expressive: scores.expressive ?? 0,
    participation: scores.participation ?? 0,
    effort: scores.effort ?? 0,
    awareness: scores.awareness ?? 0,
  };
}