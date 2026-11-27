import { designTokens } from '@isangha/design-tokens';

export type ArtVariant = 'navy' | 'rainbow' | 'calm' | 'stress' | 'grief' | 'practice' | 'course' | 'feed';

const cover = designTokens.cover as Record<string, readonly string[]>;

export const ART_GRADIENTS: Record<ArtVariant, readonly string[]> = {
  navy: cover.night,
  rainbow: cover.lavender,
  calm: cover.lavender,
  stress: cover.ocean,
  grief: cover.dusk,
  practice: cover.forest,
  course: cover.ember,
  feed: cover.dawn,
};

export function roomArtKey(category: string): ArtVariant {
  const c = category.toLowerCase();
  if (c.includes('anxiety')) return 'calm';
  if (c.includes('stress')) return 'stress';
  if (c.includes('grief')) return 'grief';
  return 'navy';
}