import { safeGetItem, safeSetItem } from './safeStorage';

/**
 * SOS nearest-helper matching.
 *
 * Privacy contract:
 * - Exact coordinates never leave the device in this build.
 * - Matching uses a coarse area label or a ~1km quantized cell, only after
 *   explicit per-alert consent, and expires with the alert.
 * - Helpers see need + language + distance band first. Name/contact/exact
 *   meeting details unlock only after a helper accepts AND the requester
 *   confirms. Either side can cancel without explanation.
 */

export type SosNeed = 'talk_now' | 'stay_on_phone' | 'step_in_nearby';
export type SosWave = 1 | 2 | 3;

export type SosConsentPrefs = {
  /** I am willing to be matched as a nearby helper. */
  helperAvailable: boolean;
  /** Helpers may be asked to physically step in nearby (separate consent). */
  helperStepIn: boolean;
  /** SOS requests may bypass my quiet hours. */
  bypassQuietHours: boolean;
  /** Share coarse area/cell for an alert I start. Re-confirmed per alert. */
  shareCoarseArea: boolean;
};

export const DEFAULT_SOS_PREFS: SosConsentPrefs = {
  helperAvailable: false,
  helperStepIn: false,
  bypassQuietHours: false,
  shareCoarseArea: false,
};

const PREFS_KEY = 'isangha-sos-consent-v1';

export async function loadSosPrefs(): Promise<SosConsentPrefs> {
  try {
    const raw = await safeGetItem(PREFS_KEY);
    return raw ? { ...DEFAULT_SOS_PREFS, ...(JSON.parse(raw) as Partial<SosConsentPrefs>) } : DEFAULT_SOS_PREFS;
  } catch {
    return DEFAULT_SOS_PREFS;
  }
}

export async function saveSosPrefs(prefs: SosConsentPrefs): Promise<void> {
  await safeSetItem(PREFS_KEY, JSON.stringify(prefs));
}

/** Quantize coordinates on-device to a coarse ~1.1km cell. Never send raw lat/lng. */
export function coarseCell(latitude: number, longitude: number): string {
  const q = (n: number) => (Math.round(n * 100) / 100).toFixed(2);
  return `cell:${q(latitude)},${q(longitude)}`;
}

export function distanceBand(minutesAway: number): string {
  if (minutesAway <= 5) return 'within ~5 min';
  if (minutesAway <= 10) return 'within ~10 min';
  if (minutesAway <= 15) return 'within ~15 min';
  if (minutesAway <= 30) return 'within ~30 min';
  return 'farther away';
}

export type SosHelperCandidate = {
  id: string;
  displayName: string;
  minutesAway: number;
  capabilities: SosNeed[];
  languages: string[];
  verified?: boolean;
  trainedListener?: boolean;
  /** Minutes since presence heartbeat; stale presence is never matched. */
  lastSeenMinutesAgo: number;
  /** Load guard so one kind person is not flooded. */
  activeAlerts?: number;
  stepInConsent?: boolean;
};

export type RankedSosHelper = SosHelperCandidate & {
  score: number;
  wave: SosWave;
  reasons: string[];
};

/** Escalation waves: nearest first, widen only if nobody accepts. */
export const SOS_WAVES: Record<SosWave, { label: string; maxMinutes: number; maxHelpers: number; waitSeconds: number; copy: string }> = {
  1: { label: 'Nearest circle', maxMinutes: 5, maxHelpers: 3, waitSeconds: 45, copy: 'Asking the nearest opted-in helpers first.' },
  2: { label: 'Wider circle', maxMinutes: 15, maxHelpers: 7, waitSeconds: 90, copy: 'No answer yet is not rejection. Widening gently to more nearby helpers.' },
  3: { label: 'Community + hosts', maxMinutes: 30, maxHelpers: 12, waitSeconds: 300, copy: 'Asking the wider community and hosts, while crisis lines stay one tap away.' },
};

export function waveForMinutes(minutesAway: number): SosWave {
  if (minutesAway <= SOS_WAVES[1].maxMinutes) return 1;
  if (minutesAway <= SOS_WAVES[2].maxMinutes) return 2;
  return 3;
}

export function rankSosHelpers(
  candidates: SosHelperCandidate[],
  request: { need: SosNeed; language?: string },
): RankedSosHelper[] {
  return candidates
    .filter((c) => c.lastSeenMinutesAgo <= 15) // presence heartbeat expiry
    .filter((c) => (c.activeAlerts ?? 0) < 1) // one active SOS per helper
    .filter((c) => request.need !== 'step_in_nearby' || c.stepInConsent)
    .map((c) => {
      const reasons: string[] = [distanceBand(c.minutesAway)];
      let score = Math.max(0, 100 - c.minutesAway * 3);
      if (c.capabilities.includes(request.need)) { score += 25; reasons.push('can help the way you asked'); }
      if (request.language && c.languages.includes(request.language)) { score += 15; reasons.push(`speaks ${request.language}`); }
      if (c.trainedListener) { score += 8; reasons.push('trained listener'); }
      if (c.verified) score += 4;
      score -= c.lastSeenMinutesAgo;
      return { ...c, score, wave: waveForMinutes(c.minutesAway), reasons };
    })
    .sort((a, b) => b.score - a.score || a.minutesAway - b.minutesAway);
}

/** Clearly-labelled preview candidates until live presence is connected. */
export const SOS_PREVIEW_CANDIDATES: SosHelperCandidate[] = [
  { id: 'preview-maya', displayName: 'Maya', minutesAway: 5, capabilities: ['talk_now', 'stay_on_phone'], languages: ['English', 'Hindi'], verified: true, trainedListener: true, lastSeenMinutesAgo: 1 },
  { id: 'preview-arjun', displayName: 'Arjun', minutesAway: 8, capabilities: ['step_in_nearby', 'talk_now'], languages: ['English', 'Hindi'], verified: true, lastSeenMinutesAgo: 2, stepInConsent: true },
  { id: 'preview-sana', displayName: 'Sana', minutesAway: 12, capabilities: ['stay_on_phone', 'talk_now'], languages: ['English', 'Assamese'], trainedListener: true, lastSeenMinutesAgo: 3 },
  { id: 'preview-host', displayName: 'Community host', minutesAway: 18, capabilities: ['talk_now', 'stay_on_phone', 'step_in_nearby'], languages: ['English', 'Hindi', 'Assamese'], verified: true, trainedListener: true, lastSeenMinutesAgo: 1, stepInConsent: true },
];
