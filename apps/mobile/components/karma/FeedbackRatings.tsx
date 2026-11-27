import { View } from 'react-native';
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

export function FeedbackRatings({ scores, onChange }: Props) {
  const { colors } = useTheme();
  return (
    <GlassCard>
      {karmaDimensions.map((d, i) => (
        <View key={d}>
          {i > 0 ? <Divider style={{ marginVertical: 20 }} /> : null}
          <RatingScale
            label={karmaDimensionLabels[d]}
            description={karmaDimensionDescriptions[d]}
            value={scores[d]}
            onChange={(v) => onChange(d, v)}
            color={karmaDimensionColor(colors, d)}
          />
        </View>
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