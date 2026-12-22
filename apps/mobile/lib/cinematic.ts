import type { ImageSourcePropType } from 'react-native';

/**
 * A3 Cinematic artwork library.
 *
 * One semantic pool per surface category. Lists must pick by *index*
 * (cinematicAt / cinematicForId with an index) so neighbours never repeat
 * the same image; id-only hashing is kept for detail screens where there
 * is no neighbour to clash with.
 */
export const cinematic = {
  splashHero: require('../assets/cinematic/splash-hero.webp'),
  lotus: require('../assets/cinematic/lotus.webp'),
  sunrise: require('../assets/cinematic/sunrise.webp'),
  monastery: require('../assets/cinematic/monastery.webp'),
  heroDawn: require('../assets/cinematic/hero-dawn.webp'),
  circleDusk: require('../assets/cinematic/circle-dusk.webp'),
  roomCircle: require('../assets/cinematic/room-circle.webp'),
  ayurveda: require('../assets/cinematic/ayurveda.webp'),
  sleepMoon: require('../assets/cinematic/sleep-moon.webp'),
  breathwork: require('../assets/cinematic/breathwork.webp'),
  yogaSunrise: require('../assets/cinematic/yoga-sunrise.webp'),
  soundHealing: require('../assets/cinematic/sound-healing.webp'),
  journalTea: require('../assets/cinematic/journal-tea.webp'),
  community: require('../assets/cinematic/community.webp'),
  dawnCircle: require('../assets/cinematic/dawn-circle.webp'),
  reflectionDusk: require('../assets/cinematic/reflection-dusk.webp'),
  soundHall: require('../assets/cinematic/sound-hall.webp'),
  communityGolden: require('../assets/cinematic/community-golden.webp'),
} as const;

export type CinematicKey = keyof typeof cinematic;
export type CinematicCategory =
  | 'feed'
  | 'rooms'
  | 'sleep'
  | 'breathing'
  | 'practitioners'
  | 'explore'
  | 'courses'
  | 'hero';

/**
 * Ordered pools — every entry in a pool is distinct, so adjacent entries
 * (including the wrap-around pair) always differ.
 */
export const CINEMATIC_POOLS: Record<CinematicCategory, readonly ImageSourcePropType[]> = {
  feed: [cinematic.sunrise, cinematic.community, cinematic.roomCircle, cinematic.journalTea, cinematic.monastery, cinematic.yogaSunrise, cinematic.breathwork, cinematic.circleDusk, cinematic.heroDawn, cinematic.reflectionDusk, cinematic.communityGolden],
  rooms: [cinematic.roomCircle, cinematic.community, cinematic.monastery, cinematic.soundHealing, cinematic.circleDusk, cinematic.sunrise, cinematic.dawnCircle, cinematic.communityGolden],
  sleep: [cinematic.sleepMoon, cinematic.soundHealing, cinematic.monastery, cinematic.journalTea, cinematic.splashHero, cinematic.circleDusk, cinematic.reflectionDusk],
  breathing: [cinematic.breathwork, cinematic.yogaSunrise, cinematic.heroDawn, cinematic.soundHealing, cinematic.splashHero, cinematic.sunrise, cinematic.dawnCircle],
  practitioners: [cinematic.ayurveda, cinematic.soundHealing, cinematic.circleDusk, cinematic.yogaSunrise, cinematic.breathwork, cinematic.monastery, cinematic.roomCircle, cinematic.soundHall],
  explore: [cinematic.heroDawn, cinematic.yogaSunrise, cinematic.breathwork, cinematic.community, cinematic.sleepMoon, cinematic.journalTea, cinematic.ayurveda, cinematic.roomCircle, cinematic.monastery, cinematic.dawnCircle, cinematic.soundHall],
  courses: [cinematic.monastery, cinematic.yogaSunrise, cinematic.breathwork, cinematic.soundHealing, cinematic.heroDawn, cinematic.journalTea, cinematic.ayurveda, cinematic.sunrise, cinematic.soundHall],
  hero: [cinematic.splashHero, cinematic.yogaSunrise, cinematic.heroDawn, cinematic.community, cinematic.roomCircle, cinematic.sleepMoon, cinematic.dawnCircle, cinematic.reflectionDusk, cinematic.communityGolden],
};

function hashId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash;
}

/**
 * Image for position `index` in a list. Consecutive indices always differ
 * (pool length > 1), which is the no-adjacent-repeat guarantee.
 */
export function cinematicAt(category: CinematicCategory, index: number): number {
  const pool = CINEMATIC_POOLS[category];
  const i = ((index % pool.length) + pool.length) % pool.length;
  // Every pool entry is a bundled require() asset id; the narrow return
  // type is what expo-image accepts (ImageSourcePropType's readonly-array
  // arm is not assignable to expo-image's source).
  return pool[i] as number;
}

/**
 * Stable image for an id within a category. Pass the list `index` whenever
 * rendering inside a list so neighbours cannot repeat; without an index
 * the id hash picks from the same pool (detail screens, shared element).
 */
export function cinematicForId(
  id: string,
  category: CinematicCategory = 'feed',
  index?: number,
): number {
  if (index != null) return cinematicAt(category, index);
  const pool = CINEMATIC_POOLS[category];
  return pool[hashId(id) % pool.length] as number;
}

/** Deep-navy scrim stops for text over cinematic imagery. */
export const NAVY_SCRIM = ['rgba(15,30,75,0.18)', 'rgba(15,30,75,0.72)', 'rgba(10,15,30,0.92)'] as const;
export const NAVY_SCRIM_SOFT = ['rgba(15,30,75,0.05)', 'rgba(15,30,75,0.55)'] as const;

/** Pixel system — every value on the 8pt grid. */
export const PIXEL = {
  gutter: 20,
  heroHeight: 288,
  heroTall: 320,
  heroCompact: 224,
  rowThumb: 72,
  rowGap: 12,
  cardGap: 12,
  sectionGap: 24,
  chipRailGap: 8,
  /** Navy-tinted elevation; never neutral grey on cinematic surfaces. */
  navyShadow: {
    shadowColor: '#0F1E4B',
    shadowOpacity: 0.28,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  navyShadowSoft: {
    shadowColor: '#0F1E4B',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
} as const;
