/** Strike ledger + SOS flow rules (D9, D10). Client and API share these. */

export const STRIKE_WARN_1 = 1;
export const STRIKE_WARN_2 = 2;
export const STRIKE_REMOVE = 3;
export const STRIKE_EXPIRY_DAYS = 30;
export const WARNING_2_MUTE_MINUTES = 10;
export const REMOVAL_BAN_HOURS = 24;
export const SOS_LISTENER_COUNTDOWN_SECONDS = 5 * 60;

export type StrikeReason =
  | 'host_report'
  | 'peer_report'
  | 'concern_reflection'
  | 'simulated_ai'
  | 'guidelines';

export type StrikeEntry = {
  id: string;
  userId: string;
  reason: StrikeReason;
  sessionId?: string;
  note?: string;
  createdAt: string; // ISO
};

export type StrikeEffect =
  | { kind: 'none'; activeCount: number }
  | { kind: 'warning'; level: 1 | 2; activeCount: number; muteMinutes?: number }
  | { kind: 'removed'; activeCount: number; banHours: number };

function daysBetween(isoA: string, isoB: string): number {
  const a = new Date(isoA).getTime();
  const b = new Date(isoB).getTime();
  return Math.abs(b - a) / (1000 * 60 * 60 * 24);
}

/** Strikes older than STRIKE_EXPIRY_DAYS do not count. */
export function activeStrikes(
  entries: StrikeEntry[],
  userId: string,
  nowIso: string = new Date().toISOString(),
): StrikeEntry[] {
  return entries
    .filter((e) => e.userId === userId)
    .filter((e) => daysBetween(e.createdAt, nowIso) <= STRIKE_EXPIRY_DAYS)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function strikeEffectForCount(activeCount: number): StrikeEffect {
  if (activeCount <= 0) return { kind: 'none', activeCount: 0 };
  if (activeCount === 1) return { kind: 'warning', level: 1, activeCount };
  if (activeCount === 2)
    return { kind: 'warning', level: 2, activeCount, muteMinutes: WARNING_2_MUTE_MINUTES };
  return { kind: 'removed', activeCount, banHours: REMOVAL_BAN_HOURS };
}

export function evaluateStrikes(
  entries: StrikeEntry[],
  userId: string,
  nowIso: string = new Date().toISOString(),
): StrikeEffect {
  return strikeEffectForCount(activeStrikes(entries, userId, nowIso).length);
}

export function warningCardCopy(level: 1 | 2 | 3, reason?: string): {
  title: string;
  body: string;
  footer: string;
} {
  const softReason = reason?.trim() || 'a community guidelines reminder';
  if (level === 1) {
    return {
      title: 'A gentle reminder',
      body: `We noticed something that may have made the circle less safe (${softReason}). Please take care with how you show up.`,
      footer: 'This is warning 1 of 3',
    };
  }
  if (level === 2) {
    return {
      title: 'Second reminder',
      body: `Your mic will be muted for ${WARNING_2_MUTE_MINUTES} minutes so the circle can settle. Please pause and rejoin the tone of the room.`,
      footer: 'This is warning 2 of 3',
    };
  }
  return {
    title: 'Removed from this room',
    body: `You've been removed for breaking guidelines. Room access pauses for ${REMOVAL_BAN_HOURS} hours.`,
    footer: 'This is warning 3 of 3',
  };
}

/** Multi-peer Concern reflections are a review signal — never an auto-strike. */
export function concernReflectionSignal(args: {
  sessionId: string;
  subjectId: string;
  reflections: { sessionId: string; subjectId: string; quick: string; raterId: string }[];
  minConcerns?: number;
}): { reviewNeeded: boolean; concernCount: number } {
  const min = args.minConcerns ?? 2;
  const concernCount = args.reflections.filter(
    (r) =>
      r.sessionId === args.sessionId &&
      r.subjectId === args.subjectId &&
      r.quick === 'concern' &&
      r.raterId !== args.subjectId,
  ).length;
  return { reviewNeeded: concernCount >= min, concernCount };
}

export type ReportRecord = {
  id: string;
  reporterId: string;
  subjectId: string;
  sessionId?: string;
  source: 'call' | 'reflection' | 'chat';
  note?: string;
  createdAt: string;
};

/** Crisis language detection for coach / chat (D6). */
export const CRISIS_TERMS = [
  'hurt myself',
  'kill myself',
  'suicide',
  'end my life',
  'want to die',
  'self harm',
  'self-harm',
  'cutting myself',
] as const;

export function containsCrisisLanguage(text: string): boolean {
  const n = text.trim().toLowerCase();
  if (!n) return false;
  return CRISIS_TERMS.some((term) => n.includes(term));
}

export type SosPhase = 'resources' | 'countdown' | 'listener_joining' | 'fallback';

export type SosFlowState = {
  phase: SosPhase;
  countdownSecondsLeft: number;
  listenerName?: string;
};

export function initialSosFlow(): SosFlowState {
  return { phase: 'resources', countdownSecondsLeft: SOS_LISTENER_COUNTDOWN_SECONDS };
}

/** Advance SOS listener flow one tick (or jump). Never promises emergency response. */
export function advanceSosListenerFlow(
  state: SosFlowState,
  args: { tickSeconds?: number; forceAnswer?: boolean; forceTimeout?: boolean; listenerName?: string },
): SosFlowState {
  const listenerName = args.listenerName ?? 'Maya';
  if (state.phase === 'resources') {
    return {
      phase: 'countdown',
      countdownSecondsLeft: SOS_LISTENER_COUNTDOWN_SECONDS,
      listenerName,
    };
  }
  if (state.phase === 'countdown') {
    if (args.forceAnswer) {
      return { phase: 'listener_joining', countdownSecondsLeft: 0, listenerName };
    }
    if (args.forceTimeout) {
      return { phase: 'fallback', countdownSecondsLeft: 0, listenerName };
    }
    const next = Math.max(0, state.countdownSecondsLeft - (args.tickSeconds ?? 1));
    if (next <= 0) {
      // Demo default: listener answers when countdown completes
      return { phase: 'listener_joining', countdownSecondsLeft: 0, listenerName };
    }
    return { ...state, countdownSecondsLeft: next };
  }
  return state;
}

export const SOS_DISCLAIMER =
  'iSangha offers peer support. It is not emergency care and never promises a response time.';
