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

export const karmaDimensionDescriptions: Record<KarmaDimension, string> = {
  understanding: 'Listened closely and understood what others shared.',
  expressive: 'Shared thoughts and feelings openly and clearly.',
  participation: 'Was present and engaged throughout the room.',
  effort: 'Put genuine care and energy into the session.',
  awareness: "Was mindful of others' space, time and feelings.",
};