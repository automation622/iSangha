import type { KarmaDimension } from '@isangha/design-tokens';
import type { SemanticColors } from '@isangha/ui';

const DIM_COLOR: Record<KarmaDimension, keyof SemanticColors> = {
  understanding: 'karmaUnderstanding',
  expressive: 'karmaExpressive',
  participation: 'karmaParticipation',
  effort: 'karmaEffort',
  awareness: 'karmaAwareness',
};

export function karmaDimensionColor(colors: SemanticColors, dimension: KarmaDimension): string {
  const key = DIM_COLOR[dimension];
  return (colors[key] as string) ?? (colors.accent as string);
}