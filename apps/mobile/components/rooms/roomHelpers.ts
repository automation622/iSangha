import {
  clampRoomCapacity,
  isRoomFull as sharedIsRoomFull,
  seatsLeft as sharedSeatsLeft,
  seatsTaken as sharedSeatsTaken,
} from '@isangha/shared';
import type { CoverVariant } from '@isangha/ui';
import type { Room } from '../../lib/seed';
import { CURRENT_USER_ID } from '../../lib/seed';
import { firstName, formatDuration, joinNames, pluralize } from '../../lib/format';

export function categoryCoverVariant(category: string, map: Record<string, CoverVariant>): CoverVariant {
  return map[category] ?? map.default ?? 'night';
}

export function roomCapacity(room: Room): number {
  return clampRoomCapacity(room.capacity);
}

export function seatsTaken(room: Room): number {
  return sharedSeatsTaken(room.participantIds);
}

export function seatsLeft(room: Room): number {
  return sharedSeatsLeft(roomCapacity(room), room.participantIds);
}

export function isRoomFull(room: Room): boolean {
  return sharedIsRoomFull(roomCapacity(room), room.participantIds);
}

export function formatLanguages(room: Room): string {
  const langs = room.languages ?? ['English'];
  return langs.join(' · ');
}

export function formatLanguagesList(room: Room): string {
  return (room.languages ?? ['English']).join(', ');
}

export function formatStartedAgo(room: Room): string {
  const m = room.startedMinutesAgo ?? 0;
  return `Started ${m} min ago`;
}

export function liveMeta(room: Room): string {
  const taken = seatsTaken(room);
  const cap = roomCapacity(room);
  return `Live now · ${taken} of ${cap}`;
}

export function hostDisplay(room: Room, getUser: (id: string) => { name: string }, hostLabel?: string): string {
  if (hostLabel === 'you' || room.hostId === CURRENT_USER_ID) return 'Hosted by you';
  return `Hosted by ${getUser(room.hostId).name}`;
}

export function hostFirstName(room: Room, getUser: (id: string) => { name: string }): string {
  return firstName(getUser(room.hostId).name);
}

export function participantNames(room: Room, getUser: (id: string) => { name: string }): string {
  const names = (room.participantIds ?? []).map((id) => firstName(getUser(id).name));
  if (names.length === 0) return 'No one yet — you could be first';
  return joinNames(names, names.length);
}

export function durationLabel(room: Room): string {
  return formatDuration(room.durationMinutes ?? 60);
}

export function scheduledWithDuration(room: Room): string {
  const when = room.scheduledAt ?? 'Soon';
  return `${when} · ${durationLabel(room)}`;
}

export function matchLabel(room: Room, percentOverride?: number, matchWhy?: string): string {
  if (matchWhy) return matchWhy;
  // A gentle suggestion, never a score: fit is not a ranking.
  void room;
  void percentOverride;
  return 'May fit you';
}

export function recurrenceLabel(room: Room): string | null {
  if (room.recurrence === 'weekdays') return 'Weekdays';
  if (room.recurrence === 'weekly') return 'Weekly';
  return null;
}

export function goingLabel(room: Room): string {
  const n = room.participantIds?.length ?? 0;
  return pluralize(n, 'going', 'going');
}

export function roomSearchMatches(room: Room, query: string, getUser: (id: string) => { name: string }): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  const host = getUser(room.hostId).name.toLowerCase();
  const hay = [
    room.title,
    room.description ?? '',
    room.category,
    ...(room.tags ?? []),
    ...(room.languages ?? []),
    host,
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

export function isScheduledToday(room: Room): boolean {
  return (room.scheduledAt ?? '').startsWith('Today');
}