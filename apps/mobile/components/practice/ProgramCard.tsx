import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge, GlassCard, ProgressBar, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import type { PracticeProgram } from '../../lib/content';
import { CoverArt, coverFor } from '../ui/CoverArt';
import { practiceMetaFor } from './practiceMeta';

export interface ProgramCardProps {
  program: PracticeProgram;
  progress: number;
  doneDays: number;
  totalDays: number;
  onPress: () => void;
}

export function ProgramCard({ program, progress, doneDays, totalDays, onPress }: ProgramCardProps) {
  const { colors } = useTheme();
  const cover = coverFor('program', program.slug);
  const meta = practiceMetaFor(program.slug);
  const complete = progress >= 1;

  return (
    <GlassCard onPress={onPress} padding={0} accessibilityLabel={program.title} style={{ overflow: 'hidden' }}>
      <CoverArt variant={cover.variant} motif={cover.motif} height={112} radius={0} />
      <View style={{ padding: 16, gap: 8 }}>
        <Text variant="title3">{program.title}</Text>
        <Text variant="callout" tone="secondary">
          {program.subtitle}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="time-outline" size={16} color={colors.textTertiary as string} />
          <Text variant="footnote" tone="tertiary">
            {meta.metaLine} · {meta.minutesLabel}
          </Text>
        </View>
        {complete ? (
          <Badge tone="success" icon="checkmark" label="Sat with every day" />
        ) : progress > 0 ? (
          <View style={{ gap: 6 }}>
            <ProgressBar value={progress} height={6} label={`${doneDays} of ${totalDays} days`} />
            <Text variant="footnote" tone="secondary">
              {doneDays} of {totalDays} days sat with
            </Text>
          </View>
        ) : null}
      </View>
    </GlassCard>
  );
}