import { useEffect, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { cinematic } from './cinematic';

export type DayPhase = 'dawn' | 'day' | 'dusk' | 'night';

/** Dynamic dawn/dusk: the app breathes with local time. */
export function phaseForHour(hour: number): DayPhase {
  if (hour >= 5 && hour < 9) return 'dawn';
  if (hour >= 9 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'dusk';
  return 'night';
}
export function schemeForPhase(p: DayPhase): 'light' | 'dark' {
  return p === 'dawn' || p === 'day' ? 'light' : 'dark';
}

export const PHASE_META: Record<DayPhase, { label: string; line: string; gradient: [string, string, string]; accent: string; image: ImageSourcePropType }> = {
  dawn: { label: 'Dawn', line: 'A soft beginning. One breath, one small room.', gradient: ['#F7C98B', '#E88CA0', '#305DC7'], accent: '#E88CA0', image: cinematic.heroDawn },
  day: { label: 'Daylight', line: 'Clear and kind. Practice in the middle of life.', gradient: ['#7FB2F0', '#305DC7', '#126B43'], accent: '#305DC7', image: cinematic.yogaSunrise },
  dusk: { label: 'Dusk', line: 'The day exhales. Reflect, share, settle.', gradient: ['#F2A65A', '#8E5EA2', '#0F1E4B'], accent: '#F2A65A', image: cinematic.circleDusk },
  night: { label: 'Night', line: 'Quiet hours. Sleep stories and gentle rooms.', gradient: ['#0F1E4B', '#1B2A5E', '#0A0F1E'], accent: '#F2D492', image: cinematic.sleepMoon },
};

/** Re-renders each minute so theme/hero cross the phase boundary live. */
export function useDayPhase(): { phase: DayPhase; meta: (typeof PHASE_META)[DayPhase]; now: Date } {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  const phase = phaseForHour(now.getHours());
  return { phase, meta: PHASE_META[phase], now };
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const PERSONAL_POOL: ImageSourcePropType[] = [
  cinematic.heroDawn, cinematic.yogaSunrise, cinematic.circleDusk, cinematic.journalTea,
  cinematic.roomCircle, cinematic.breathwork, cinematic.soundHealing, cinematic.community,
];

/**
 * Personal artwork hero: deterministic per person + day + phase, so the
 * hero feels made for you today and changes tomorrow — never random flicker.
 */
export function personalArtwork(name: string, phase: DayPhase, date = new Date()): ImageSourcePropType {
  const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  if (phase === 'night') return cinematic.sleepMoon;
  return PERSONAL_POOL[hash(`${name}|${dayKey}|${phase}`) % PERSONAL_POOL.length];
}
