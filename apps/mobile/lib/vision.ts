/**
 * Atin vision seams — not-for-profit, rooms first, no clout.
 * UI uses these constants/helpers; backend/i18n/payment providers plug in later.
 */

export const VISION = {
  notForProfit: true,
  freeByDefault: true,
  /** Optional upkeep ceiling; free if someone cannot afford it. */
  upkeepMaxUsdMonthly: 1,
  roomCap: 8,
  warningsBeforeRemoval: 3,
} as const;

export type AppLanguage = { code: string; label: string; nativeLabel: string; rtl?: boolean };

/** Multilingual seam: add locales here; strings move to i18n bundles per code. */
export const APP_LANGUAGES: AppLanguage[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', rtl: true },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', rtl: true },
];

export type DonationChoice = { id: string; label: string; amountUsd: number | null; note: string };

/** Donation UX: no fixed price, free is a first-class choice, never locked out. */
export const DONATION_CHOICES: DonationChoice[] = [
  { id: 'free', label: 'Join free', amountUsd: 0, note: 'Always welcome. No questions.' },
  { id: 'upkeep', label: '$1 upkeep', amountUsd: 1, note: 'Covers platform costs only.' },
  { id: 'give', label: 'Give what feels right', amountUsd: null, note: 'Any amount, only if it helps you.' },
];

export type ConsentGateState = 'locked-no-room' | 'waiting-peer' | 'waiting-you' | 'open' | 'blocked';

export function consentGateState(input: {
  sharedRoom: boolean;
  youOpened: boolean;
  peerOpened: boolean;
  blocked?: boolean;
}): ConsentGateState {
  if (input.blocked) return 'blocked';
  if (!input.sharedRoom) return 'locked-no-room';
  if (input.youOpened && input.peerOpened) return 'open';
  if (input.youOpened) return 'waiting-peer';
  return 'waiting-you';
}

export const CONSENT_GATE_COPY: Record<ConsentGateState, { title: string; body: string }> = {
  'locked-no-room': {
    title: '1-on-1 is locked',
    body: 'Nobody can message you directly. First connect inside a small room together.',
  },
  'waiting-peer': {
    title: 'Waiting for them to open it',
    body: 'You opened 1-on-1 after your room. It unlocks only when they open it too.',
  },
  'waiting-you': {
    title: 'Open 1-on-1 only if you want',
    body: 'You connected in a room. Nothing opens until you choose it — and they choose it too.',
  },
  open: {
    title: 'Both of you opened this',
    body: 'You met in a room first, then both chose 1-on-1. Either of you can close it anytime.',
  },
  blocked: { title: 'Closed', body: 'This connection is closed for safety.' },
};

export type NearbyHelper = { id: string; name: string; minutesAway: number; can: string };

/** Local SOS seam: replace with geo query (opt-in location, coarse distance only). */
export const NEARBY_HELPERS_DEMO: NearbyHelper[] = [
  { id: 'h1', name: 'Maya Joseph', minutesAway: 5, can: 'Can call you now' },
  { id: 'h2', name: 'Arjun Nair', minutesAway: 8, can: 'Can step in nearby' },
  { id: 'h3', name: 'Sana Sheikh', minutesAway: 12, can: 'Can stay on the phone' },
];

export const WARNING_STEPS = [
  { level: 1, title: 'Warning 1', body: 'Gentle reminder. AI noticed language that may hurt someone.' },
  { level: 2, title: 'Warning 2', body: 'Mic may be muted in this room. Please reset with kindness.' },
  { level: 3, title: 'Warning 3', body: 'Removed from the room. Repeated harm means leaving iSangha.' },
] as const;
