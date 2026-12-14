import {
  clampRoomCapacity,
  scoreRoomMatch,
  type CoreSyncAnswers,
  type MatchableRoom,
  type RoomMatch,
} from '@isangha/shared';
import type { Room } from './seed';

export function roomToMatchable(room: Room): MatchableRoom {
  return {
    id: room.id,
    title: room.title,
    topic: room.category,
    languages: room.languages ?? ['English'],
    seatsTaken: 1 + (room.participantIds?.length ?? 0),
    capacity: clampRoomCapacity(room.capacity),
    isLive: room.isLive,
    scheduledAt: room.scheduledAt ?? null,
  };
}

export function matchRooms(
  answers: CoreSyncAnswers,
  rooms: Room[],
): Array<{ room: Room; match: RoomMatch }> {
  return rooms.map((room) => ({
    room,
    match: scoreRoomMatch(answers, roomToMatchable(room)),
  }));
}
