/** Trust Centre data seam — demo-labelled until real ledger/API lands. No fake live numbers. */
export const TRUST_DEMO = true;
export const UPKEEP = {
  label: 'Monthly upkeep (preview example, not live figures)',
  fundedPct: 68,
  reserveMonths: 2.4,
  costs: [
    { id: 'servers', label: 'Servers & storage', pct: 34 },
    { id: 'live', label: 'Live rooms (video/voice)', pct: 28 },
    { id: 'ai', label: 'AI coach & moderation', pct: 18 },
    { id: 'sms', label: 'OTP, push & email', pct: 8 },
    { id: 'access', label: 'Accessibility & translation', pct: 12 },
  ],
} as const;
export const ALLOCATION = [
  { id: 'infra', label: 'Infrastructure', pct: 40 },
  { id: 'safety', label: 'Safety & moderation', pct: 25 },
  { id: 'access', label: 'Accessibility & languages', pct: 15 },
  { id: 'practitioners', label: 'Practitioner support', pct: 10 },
  { id: 'reserves', label: 'Reserves', pct: 10 },
] as const;
export type DonationRecord = {
  id: string; amountCents: number; cadence: 'once' | 'monthly';
  status: 'pledged' | 'cancelled'; createdAt: string; context: string;
};
export const TRUST_COPY = {
  freeComplete: 'Free is complete, never lesser. Giving is gratitude — it never buys access, features or status.',
  anonymity: 'Your giving stays private by default. Hosts never see who gave what, and your data is never sold.',
  cancel: 'Change your mind anytime — cancelling takes one tap, needs no explanation, and your access never changes.',
  refund: 'Gave by mistake, or life changed? Once payments are live, ask within 30 days and we will refund you. A failed payment never blocks your access.',
  governance: 'Before real donations open, we will publish our legal entity, board and audited financials here — so you can see exactly who is looking after this.',
  safety: 'Our safety report shares totals only — warnings, removals and SOS responses — never anyone\'s personal data.',
} as const;
