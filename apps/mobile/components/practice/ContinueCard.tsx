import { View } from 'react-native';
import { Badge, GlassCard, IconButton, ProgressBar, Text } from '@isangha/ui';
import type { PracticeProgram } from '../../lib/content';
import { CoverArt, coverFor } from '../ui/CoverArt';
import { useTheme } from '../../lib/theme';

export interface ContinueCardProps {
  program: PracticeProgram;
  dayIndex: number;
  totalDays: number;
  durationMinutes: number;
  progressValue: number;
  onBegin: () => void;
}

export function ContinueCard({
  program,
  dayIndex,
  totalDays,
  durationMinutes,
  progressValue,
  onBegin,
}: ContinueCardProps) {
  const cover = coverFor('program', program.slug);
  const { radius } = useTheme();

  return (
    <GlassCard tint={cover.variant} accessibilityLabel={`Begin Day ${dayIndex}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <CoverArt variant={cover.variant} motif={cover.motif} height={64} radius={radius.md} style={{ width: 64 }} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text variant="overline" tone="accent">
            PICK UP GENTLY
          </Text>
          <Text variant="headline">{program.title}</Text>
          <Text variant="footnote" tone="secondary">
            Day {dayIndex} of {totalDays} · {durationMinutes} min
          </Text>
          <ProgressBar value={progressValue} height={4} label={`Day ${dayIndex} progress`} />
        </View>
        <IconButton
          icon="play"
          variant="solid"
          size={40}
          accessibilityLabel={`Begin Day ${dayIndex}`}
          onPress={onBegin}
        />
      </View>
    </GlassCard>
  );
}