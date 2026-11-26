export type ArtVariant = 'navy' | 'rainbow' | 'calm' | 'stress' | 'grief' | 'practice' | 'course' | 'feed';

export const ART_GRADIENTS: Record<ArtVariant, readonly [string, string, ...string[]]> = {
  navy: ['#0D1218', '#1A2B4A', '#305DC7'],
  rainbow: ['#305DC7', '#5B7FD6', '#8FB0F0', '#E9EFFE'],
  calm: ['#305DC7', '#4A7DE0', '#A8C4F5'],
  stress: ['#1E3A5F', '#305DC7', '#6B9AE8'],
  grief: ['#1A2332', '#3D4F7A', '#6B8FE8'],
  practice: ['#243B6E', '#305DC7', '#7BA3EB'],
  course: ['#1F2D50', '#4368C7', '#9AB8F2'],
  feed: ['#2C4A8C', '#5080D8', '#C5D9FA'],
};

export function roomArtKey(category: string): ArtVariant {
  const c = category.toLowerCase();
  if (c.includes('anxiety')) return 'calm';
  if (c.includes('stress')) return 'stress';
  if (c.includes('grief')) return 'grief';
  return 'navy';
}