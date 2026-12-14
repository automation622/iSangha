/** Room capacity rules (D2). Host counts toward the cap. */

export const DEFAULT_ROOM_CAP = 5;
export const MAX_ROOM_CAP = 6;
export const MIN_ROOM_CAP = 2;

export function clampRoomCapacity(n: number | undefined | null): number {
  if (n == null || Number.isNaN(n)) return DEFAULT_ROOM_CAP;
  return Math.min(MAX_ROOM_CAP, Math.max(MIN_ROOM_CAP, Math.floor(n)));
}

/** Seats taken = host (1) + other participants. */
export function seatsTaken(participantIdsExcludingHost: string[] | undefined | null): number {
  return 1 + (participantIdsExcludingHost?.length ?? 0);
}

export function seatsLeft(capacity: number, participantIdsExcludingHost: string[] | undefined | null): number {
  return Math.max(0, clampRoomCapacity(capacity) - seatsTaken(participantIdsExcludingHost));
}

export function isRoomFull(capacity: number, participantIdsExcludingHost: string[] | undefined | null): boolean {
  return seatsLeft(capacity, participantIdsExcludingHost) <= 0;
}

/**
 * Whether a user may take a seat.
 * Does not check Soul Sync or reflection — those are separate gates.
 */
export function canTakeSeat(args: {
  capacity: number;
  participantIds: string[];
  hostId: string;
  userId: string;
  removedIds?: string[];
}): { ok: true } | { ok: false; reason: 'full' | 'removed' | 'already_seated' } {
  const { capacity, participantIds, hostId, userId, removedIds = [] } = args;
  if (removedIds.includes(userId)) return { ok: false, reason: 'removed' };
  if (userId === hostId || participantIds.includes(userId)) return { ok: false, reason: 'already_seated' };
  const others = participantIds.filter((id) => id !== hostId);
  if (isRoomFull(capacity, others)) return { ok: false, reason: 'full' };
  return { ok: true };
}

/** Camera defaults off for every join (D1). */
export const DEFAULT_CAMERA_ON = false;
