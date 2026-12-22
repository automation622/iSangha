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

export const QUICK_DONATION_AMOUNTS_USD = [1, 100, 500] as const;

export type DonationChoiceId = 'free' | 'quick-1' | 'quick-100' | 'quick-500' | 'custom';
export type DonationChoice = {
  id: DonationChoiceId;
  label: string;
  amountUsd: number | null;
  note: string;
};

/**
 * Donation UX: free is first-class and complete. Quick amounts are optional
 * gratitude only — a larger gift never buys access, features, or status.
 */
export const DONATION_CHOICES: DonationChoice[] = [
  {
    id: 'free',
    label: 'Join free · $0',
    amountUsd: 0,
    note: 'Free is complete, and you are just as welcome. No explanation needed, ever.',
  },
  ...QUICK_DONATION_AMOUNTS_USD.map((amountUsd) => ({
    id: `quick-${amountUsd}` as DonationChoiceId,
    label: `$${amountUsd}`,
    amountUsd,
    note:
'Thank you. Every amount is received the same way — with gratitude, and the same complete access as free.',
  })),
  {
    id: 'custom',
    label: 'Custom amount',
    amountUsd: null,
    note: 'Give what feels right, if anything. Same complete access as free.',
  },
];

/** Strict USD parser for custom gifts: digits with up to two decimal places. */
export function parseCustomDonationCents(value: string): number {
  const trimmed = value.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) return 0;
  const cents = Math.round(Number(trimmed) * 100);
  return Number.isSafeInteger(cents) && cents > 0 ? cents : 0;
}

export function formatDonationUsd(amountCents: number): string {
  const dollars = Math.floor(amountCents / 100);
  const cents = amountCents % 100;
  const grouped = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return cents === 0 ? `$${grouped}` : `$${grouped}.${String(cents).padStart(2, '0')}`;
}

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
    title: '1-on-1 begins with consent',
    body: 'Nobody can message you directly. Meet inside a small room first, then decide together.',
  },
  'waiting-peer': {
    title: 'Waiting for them to open it',
    body: 'You have opened 1-on-1 after your room. It begins only if they choose it too — no pressure either way.',
  },
  'waiting-you': {
    title: 'Open 1-on-1 only if you want',
    body: 'You connected in a room. Nothing opens unless you choose it — and they choose it too.',
  },
  open: {
    title: 'Both of you opened this',
    body: 'You met in a room first, then both chose 1-on-1. Either of you can close it anytime, no explanation needed.',
  },
  blocked: { title: 'Closed for safety', body: 'This connection is closed. You do not need to do anything else.' },
};

export type NearbyHelper = { id: string; name: string; minutesAway: number; can: string };

/** Local SOS seam: replace with geo query (opt-in location, coarse distance only). */
export const NEARBY_HELPERS_DEMO: NearbyHelper[] = [
  { id: 'h1', name: 'Maya Joseph', minutesAway: 5, can: 'Can call you now' },
  { id: 'h2', name: 'Arjun Nair', minutesAway: 8, can: 'Can step in nearby' },
  { id: 'h3', name: 'Sana Sheikh', minutesAway: 12, can: 'Can stay on the phone' },
];

export const WARNING_STEPS = [
  { level: 1, title: 'A gentle reminder', body: 'Something said may have hurt someone here. Take a breath — kindness keeps this circle safe.' },
  { level: 2, title: 'A firmer boundary', body: 'Your mic may be muted in this room. Please reset with kindness, or rest and return another time.' },
  { level: 3, title: 'Leaving this room', body: 'Repeated harm means leaving the room, and may mean leaving iSangha. Safety comes first, for everyone.' },
] as const;
