/**
 * Live room (video call) seam — Phase A.
 *
 * Real path (Phase B/C): server mints a LiveKit token at
 *   POST {EXPO_PUBLIC_API_URL}/rooms/:roomId/livekit-token
 * and a native adapter registered via registerLiveRoomAdapter()
 * (backed by @livekit/react-native in an EAS dev build — Expo Go
 * cannot load it) connects to EXPO_PUBLIC_LIVEKIT_URL.
 *
 * Fallback path (default today): a demo session that drives the exact
 * same UI — participant tiles, chat, reactions, hand raise, speaker
 * routing — locally, so the call screen is fully usable and testable
 * with zero backend. The UI always labels which mode it is in.
 */

import { coreApi } from './coreApi';

export type LiveConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'failed';

export type LiveMode = 'livekit' | 'demo';

export interface LiveParticipant {
  id: string;
  name: string;
  isHost?: boolean;
  isYou?: boolean;
  micOn: boolean;
  cameraOn: boolean;
  handRaised?: boolean;
  speaking?: boolean;
  /** 0–3 bars, for the tile connection indicator. */
  connectionQuality?: 0 | 1 | 2 | 3;
}

export interface LiveChatMessage {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  sentAt: number;
  /** Set when AI moderation held/flagged the message. */
  flagged?: boolean;
}

export type LiveReactionKind = 'heart' | 'lotus' | 'clap' | 'support';

export interface LiveReaction {
  id: string;
  kind: LiveReactionKind;
  fromId: string;
  fromName: string;
  sentAt: number;
}

export const LIVE_REACTIONS: Array<{ kind: LiveReactionKind; label: string; glyph: string }> = [
  { kind: 'heart', label: 'Send love', glyph: '♥' },
  { kind: 'lotus', label: 'Send lotus', glyph: '✿' },
  { kind: 'clap', label: 'Applaud', glyph: '👏' },
  { kind: 'support', label: 'I am with you', glyph: '🤲' },
];

export type LiveRoomEvent =
  | { type: 'state'; state: LiveConnectionState }
  | { type: 'chat'; message: LiveChatMessage }
  | { type: 'reaction'; reaction: LiveReaction }
  | { type: 'participant-joined'; participant: LiveParticipant }
  | { type: 'participant-left'; participantId: string }
  | { type: 'moderation'; level: 1 | 2 | 3; reason: string };

export interface JoinLiveRoomOptions {
  roomId: string;
  identity: string;
  displayName: string;
  micOn: boolean;
  cameraOn: boolean;
}

export interface LiveRoomSession {
  readonly mode: LiveMode;
  readonly state: LiveConnectionState;
  join(): Promise<void>;
  leave(): Promise<void>;
  setMic(on: boolean): Promise<void>;
  setCamera(on: boolean): Promise<void>;
  /** Route audio to loudspeaker (true) or earpiece (false). */
  setSpeaker(on: boolean): Promise<void>;
  setHandRaised(on: boolean): Promise<void>;
  sendChat(body: string): Promise<LiveChatMessage>;
  sendReaction(kind: LiveReactionKind): Promise<LiveReaction>;
  onEvent(listener: (event: LiveRoomEvent) => void): () => void;
}

/**
 * Native adapter contract for Phase C. A dev-build module wraps
 * @livekit/react-native's Room and registers itself at startup;
 * until then createLiveRoomSession() returns the demo session.
 */
export interface LiveRoomAdapter {
  create(options: JoinLiveRoomOptions, token: string, url: string): LiveRoomSession;
}

let registeredAdapter: LiveRoomAdapter | null = null;

export function registerLiveRoomAdapter(adapter: LiveRoomAdapter | null): void {
  registeredAdapter = adapter;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
const LIVEKIT_URL = process.env.EXPO_PUBLIC_LIVEKIT_URL;

export function liveKitConfigured(): boolean {
  return Boolean(API_URL && LIVEKIT_URL && registeredAdapter);
}

async function fetchLiveKitToken(options: JoinLiveRoomOptions): Promise<string | null> {
  const viaCore = await coreApi.liveKitToken(options.roomId, options.identity, options.displayName);
  if (viaCore?.token) return viaCore.token;
  if (!API_URL) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${API_URL}/rooms/${encodeURIComponent(options.roomId)}/livekit-token`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ identity: options.identity, name: options.displayName }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    return data.token ?? null;
  } catch {
    return null;
  }
}

let seq = 0;
function nextId(prefix: string): string {
  seq += 1;
  return `${prefix}-${Date.now()}-${seq}`;
}

/**
 * Local moderation pre-check for chat. This is a Phase A stand-in for
 * the server AI moderator: obvious bullying/abuse phrases are held and
 * escalate the warning flow (1 → 2 mute → 3 removal). Voice moderation
 * happens server-side on the LiveKit audio track in Phase B.
 */
const ABUSE_PATTERNS = [
  /\b(shut up|stupid|idiot|loser|hate you|kill yourself|worthless|pathetic)\b/i,
  /\b(gaali|chup kar|bewakoof)\b/i,
];

export function moderateChat(body: string): { flagged: boolean; reason?: string } {
  for (const pattern of ABUSE_PATTERNS) {
    if (pattern.test(body)) {
      return { flagged: true, reason: 'Message may break the zero-bullying guideline' };
    }
  }
  return { flagged: false };
}

class DemoLiveRoomSession implements LiveRoomSession {
  readonly mode: LiveMode = 'demo';
  state: LiveConnectionState = 'idle';
  private listeners = new Set<(event: LiveRoomEvent) => void>();
  private timers: ReturnType<typeof setTimeout>[] = [];
  private warningLevel = 0;

  constructor(private options: JoinLiveRoomOptions) {}

  private emit(event: LiveRoomEvent): void {
    this.listeners.forEach((listener) => listener(event));
  }

  private setState(state: LiveConnectionState): void {
    this.state = state;
    this.emit({ type: 'state', state });
  }

  onEvent(listener: (event: LiveRoomEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async join(): Promise<void> {
    this.setState('connecting');
    await new Promise((resolve) => setTimeout(resolve, 450));
    this.setState('connected');
    // A gentle host welcome so the chat panel is alive on first open.
    this.timers.push(
      setTimeout(() => {
        this.emit({
          type: 'chat',
          message: {
            id: nextId('msg'),
            authorId: 'host',
            authorName: 'Host',
            body: 'Welcome to the circle. Cameras are optional — speak when you are ready, or use chat and reactions.',
            sentAt: Date.now(),
          },
        });
      }, 1200),
    );
  }

  async leave(): Promise<void> {
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.setState('disconnected');
    this.listeners.clear();
  }

  async setMic(_on: boolean): Promise<void> {}
  async setCamera(_on: boolean): Promise<void> {}
  async setSpeaker(_on: boolean): Promise<void> {}
  async setHandRaised(_on: boolean): Promise<void> {}

  async sendChat(body: string): Promise<LiveChatMessage> {
    const verdict = moderateChat(body);
    const message: LiveChatMessage = {
      id: nextId('msg'),
      authorId: this.options.identity,
      authorName: this.options.displayName,
      body: verdict.flagged ? 'Message held by AI moderation' : body,
      sentAt: Date.now(),
      flagged: verdict.flagged,
    };
    this.emit({ type: 'chat', message });
    if (verdict.flagged) {
      this.warningLevel = Math.min(3, this.warningLevel + 1);
      this.emit({
        type: 'moderation',
        level: this.warningLevel as 1 | 2 | 3,
        reason: verdict.reason ?? 'Guideline check',
      });
    }
    return message;
  }

  async sendReaction(kind: LiveReactionKind): Promise<LiveReaction> {
    const reaction: LiveReaction = {
      id: nextId('rxn'),
      kind,
      fromId: this.options.identity,
      fromName: this.options.displayName,
      sentAt: Date.now(),
    };
    this.emit({ type: 'reaction', reaction });
    return reaction;
  }
}

/**
 * Create a session: real LiveKit when configured + adapter registered
 * + token mint succeeds, otherwise the demo session. Never throws —
 * the call screen must always open.
 */
export async function createLiveRoomSession(
  options: JoinLiveRoomOptions,
): Promise<LiveRoomSession> {
  if (liveKitConfigured() && registeredAdapter && LIVEKIT_URL) {
    const token = await fetchLiveKitToken(options);
    if (token) {
      try {
        return registeredAdapter.create(options, token, LIVEKIT_URL);
      } catch {
        // Fall through to demo — a broken native adapter must not
        // block someone from entering their circle.
      }
    }
  }
  return new DemoLiveRoomSession(options);
}
