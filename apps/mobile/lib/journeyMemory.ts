import { safeGetItem, safeSetItem } from './safeStorage';

/**
 * Journey memory (AI product head): the coach may remember a person's
 * story over time ONLY with explicit consent, only on this device by
 * default, and sharing with a practitioner is per-section, time-boxed
 * and revocable. Summary-only — raw chats are never shared.
 */
export type JourneySectionId = 'mood' | 'practice' | 'reflections' | 'rooms' | 'goals';
export interface JourneyConsent {
  /** Master switch: coach may keep journey notes at all. Default off. */
  remember: boolean;
  /** Per-section opt-in for practitioner sharing. Default all off. */
  shareSections: Record<JourneySectionId, boolean>;
  updatedAt: string;
}
export interface JourneyNote { id: string; section: JourneySectionId; text: string; createdAt: string }
export interface JourneyShare {
  id: string; practitionerId: string; sections: JourneySectionId[];
  summary: string; createdAt: string; expiresAt: string; revokedAt: string | null;
}
const KEY = 'isangha-journey-v1';
interface Store { consent: JourneyConsent; notes: JourneyNote[]; shares: JourneyShare[] }
const empty = (): Store => ({
  consent: { remember: false, shareSections: { mood: false, practice: false, reflections: false, rooms: false, goals: false }, updatedAt: new Date(0).toISOString() },
  notes: [], shares: [],
});
async function load(): Promise<Store> {
  try { const raw = await safeGetItem(KEY); return raw ? { ...empty(), ...JSON.parse(raw) } : empty(); }
  catch { return empty(); }
}
async function save(s: Store) { await safeSetItem(KEY, JSON.stringify(s)); }

export async function getJourneyConsent(): Promise<JourneyConsent> { return (await load()).consent; }
export async function setJourneyConsent(patch: Partial<JourneyConsent>): Promise<JourneyConsent> {
  const s = await load();
  s.consent = { ...s.consent, ...patch, shareSections: { ...s.consent.shareSections, ...(patch.shareSections ?? {}) }, updatedAt: new Date().toISOString() };
  if (!s.consent.remember) s.notes = []; // turning memory off forgets, immediately
  await save(s); return s.consent;
}
/** Returns false (stores nothing) when consent is off — consent is the gate. */
export async function addJourneyNote(section: JourneySectionId, text: string): Promise<boolean> {
  const s = await load(); if (!s.consent.remember || !text.trim()) return false;
  s.notes = [{ id: `jn-${Date.now()}`, section, text: text.trim().slice(0, 500), createdAt: new Date().toISOString() }, ...s.notes].slice(0, 200);
  await save(s); return true;
}
export async function listJourneyNotes(): Promise<JourneyNote[]> { return (await load()).notes; }
export async function deleteJourneyNote(id: string) { const s = await load(); s.notes = s.notes.filter((n) => n.id !== id); await save(s); }

/** Plain-language summary of opted-in sections only. Never invents content. */
export function buildJourneySummary(notes: JourneyNote[], sections: JourneySectionId[]): string {
  const picked = notes.filter((n) => sections.includes(n.section));
  if (!picked.length) return 'Nothing shared yet — this summary is empty until you choose what to include.';
  return sections.map((sec) => {
    const rows = picked.filter((n) => n.section === sec).slice(0, 5);
    return rows.length ? `${sec[0].toUpperCase()}${sec.slice(1)}:\n${rows.map((r) => `• ${r.text}`).join('\n')}` : '';
  }).filter(Boolean).join('\n\n');
}
/** Create a 7-day, revocable share. Requires master consent + section opt-ins. */
export async function createJourneyShare(practitionerId: string): Promise<JourneyShare | null> {
  const s = await load(); if (!s.consent.remember) return null;
  const sections = (Object.keys(s.consent.shareSections) as JourneySectionId[]).filter((k) => s.consent.shareSections[k]);
  if (!sections.length) return null;
  const now = new Date();
  const share: JourneyShare = {
    id: `js-${now.getTime()}`, practitionerId, sections,
    summary: buildJourneySummary(s.notes, sections),
    createdAt: now.toISOString(), expiresAt: new Date(now.getTime() + 7 * 864e5).toISOString(), revokedAt: null,
  };
  s.shares = [share, ...s.shares]; await save(s); return share;
}
export async function revokeJourneyShare(id: string) {
  const s = await load(); s.shares = s.shares.map((x) => x.id === id ? { ...x, revokedAt: new Date().toISOString() } : x); await save(s);
}
export const isShareActive = (x: JourneyShare, now = new Date()) => !x.revokedAt && new Date(x.expiresAt) > now;
export async function listJourneyShares(): Promise<JourneyShare[]> { return (await load()).shares; }
