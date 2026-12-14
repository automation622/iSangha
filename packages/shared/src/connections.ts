/** 1:1 chat unlocks only after a shared room + mutual opt-in (D4). */

export type ConnectionGateInput = {
  sharedSessionIds: string[];
  /** User A opted in to stay in touch with B after a shared session */
  aOptedIn: boolean;
  /** User B opted in to stay in touch with A */
  bOptedIn: boolean;
  aBlockedB?: boolean;
  bBlockedA?: boolean;
  unmatched?: boolean;
};

export function canChat(input: ConnectionGateInput): {
  ok: boolean;
  reason?: 'no_shared_session' | 'awaiting_opt_in' | 'blocked' | 'unmatched';
} {
  if (input.unmatched) return { ok: false, reason: 'unmatched' };
  if (input.aBlockedB || input.bBlockedA) return { ok: false, reason: 'blocked' };
  if (!input.sharedSessionIds.length) return { ok: false, reason: 'no_shared_session' };
  if (!input.aOptedIn || !input.bOptedIn) return { ok: false, reason: 'awaiting_opt_in' };
  return { ok: true };
}

export type Connection = {
  id: string;
  userIds: [string, string];
  sharedSessionId: string;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  connectionId: string;
  fromUserId: string;
  body: string;
  createdAt: string;
};
