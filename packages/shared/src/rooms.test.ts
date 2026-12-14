import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CAMERA_ON,
  DEFAULT_ROOM_CAP,
  MAX_ROOM_CAP,
  canTakeSeat,
  clampRoomCapacity,
  isRoomFull,
  seatsLeft,
  seatsTaken,
} from './rooms';

describe('room capacity', () => {
  it('defaults to 5 and caps at 6', () => {
    expect(clampRoomCapacity(undefined)).toBe(DEFAULT_ROOM_CAP);
    expect(clampRoomCapacity(5)).toBe(5);
    expect(clampRoomCapacity(6)).toBe(6);
    expect(clampRoomCapacity(9)).toBe(MAX_ROOM_CAP);
    expect(clampRoomCapacity(1)).toBe(2);
  });

  it('counts host toward the cap', () => {
    expect(seatsTaken([])).toBe(1);
    expect(seatsTaken(['a', 'b'])).toBe(3);
    expect(seatsLeft(5, ['a', 'b', 'c', 'd'])).toBe(0);
    expect(isRoomFull(5, ['a', 'b', 'c', 'd'])).toBe(true);
    expect(isRoomFull(5, ['a', 'b'])).toBe(false);
  });

  it('canTakeSeat respects full, removed, and already seated', () => {
    expect(
      canTakeSeat({
        capacity: 5,
        participantIds: ['h', 'a'],
        hostId: 'h',
        userId: 'u',
      }),
    ).toEqual({ ok: true });

    expect(
      canTakeSeat({
        capacity: 5,
        participantIds: ['h', 'a', 'b', 'c', 'd'],
        hostId: 'h',
        userId: 'u',
      }).ok,
    ).toBe(false);

    expect(
      canTakeSeat({
        capacity: 5,
        participantIds: ['h'],
        hostId: 'h',
        userId: 'u',
        removedIds: ['u'],
      }),
    ).toEqual({ ok: false, reason: 'removed' });

    expect(
      canTakeSeat({
        capacity: 5,
        participantIds: ['h', 'u'],
        hostId: 'h',
        userId: 'u',
      }),
    ).toEqual({ ok: false, reason: 'already_seated' });
  });

  it('keeps camera off by default (D1)', () => {
    expect(DEFAULT_CAMERA_ON).toBe(false);
  });
});
