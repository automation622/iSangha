import tokens from '../../../design/design-tokens.json';

export const designTokens = tokens;
export const darkColorTokens = tokens.colorDark as typeof tokens.color & {
  gradientNavy: string[];
  gradientRainbow: string[];
};

export type DesignTokens = typeof tokens;

export const karmaDimensions = [
  'understanding',
  'expressive',
  'participation',
  'effort',
  'awareness',
] as const;

export type KarmaDimension = (typeof karmaDimensions)[number];

export const karmaDimensionLabels: Record<KarmaDimension, string> = {
  understanding: 'Understanding',
  expressive: 'Expressive',
  participation: 'Participation',
  effort: 'Effort',
  awareness: 'Awareness',
};