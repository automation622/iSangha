/** Trust Centre data seam — demo-labelled until real ledger/API lands. No fake live numbers. */
export const TRUST_DEMO = true;
export const UPKEEP = {
  label: 'Monthly upkeep (preview example)',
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
  freeComplete: 'Free is complete, never lesser. Donation is gratitude, never an unlock.',
  anonymity: 'Donor anonymity by default. Hosts never see who gave what. Data is never sold.',
  cancel: 'Cancel recurring support in one tap, anytime. Access never changes.',
  refund: 'Mistake? Ask within 30 days for a refund once payments are live. Failed payments never block access.',
  governance: 'Legal entity, board and audited financials will be published here before real donations open.',
  safety: 'Safety report (aggregate only): warnings, removals and SOS responses — no personal data, ever.',
} as const;
