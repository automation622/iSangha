import type { Practitioner } from './practitioners';

/**
 * Practitioner trust signals — transparent checklist, not a rating.
 * No stars, no follower counts: what was checked, in plain words.
 * Server verification workflow plugs in behind these fields later.
 */
export interface TrustSignal { id: string; label: string; detail: string; ok: boolean }
export function practitionerTrust(p: Practitioner): { signals: TrustSignal[]; checked: number; total: number } {
  const signals: TrustSignal[] = [
    { id: 'identity', label: 'Identity checked', detail: p.verified ? 'Name and photo verified by the community team' : 'Verification pending — meet in a public room first', ok: p.verified },
    { id: 'donation', label: 'Donation-based, always', detail: 'No fixed price; giving nothing is completely fine', ok: p.events.every((e) => e.donation) },
    { id: 'small', label: 'Small, human circles', detail: 'Sessions stay small so everyone is heard', ok: p.events.every((e) => (e.capacity ?? 20) <= 20) },
    { id: 'languages', label: 'Languages shared openly', detail: p.languages.join(' · '), ok: p.languages.length > 0 },
    { id: 'teachings', label: 'Free teachings first', detail: p.videos.length ? `${p.videos.length} free teaching${p.videos.length > 1 ? 's' : ''} — learn before you ever give` : 'No teachings yet', ok: p.videos.length > 0 },
    { id: 'scope', label: 'Honest scope', detail: 'Peer wellness companion, not a clinician — never a diagnosis', ok: true },
  ];
  return { signals, checked: signals.filter((s) => s.ok).length, total: signals.length };
}
