import { describe, expect, it } from 'vitest';
import { canChat } from './connections';

describe('canChat', () => {
  it('requires shared session + mutual opt-in', () => {
    expect(
      canChat({
        sharedSessionIds: [],
        aOptedIn: true,
        bOptedIn: true,
      }),
    ).toEqual({ ok: false, reason: 'no_shared_session' });

    expect(
      canChat({
        sharedSessionIds: ['s1'],
        aOptedIn: true,
        bOptedIn: false,
      }),
    ).toEqual({ ok: false, reason: 'awaiting_opt_in' });

    expect(
      canChat({
        sharedSessionIds: ['s1'],
        aOptedIn: true,
        bOptedIn: true,
      }),
    ).toEqual({ ok: true });
  });

  it('blocks unmatched or blocked pairs', () => {
    expect(
      canChat({
        sharedSessionIds: ['s1'],
        aOptedIn: true,
        bOptedIn: true,
        unmatched: true,
      }).reason,
    ).toBe('unmatched');

    expect(
      canChat({
        sharedSessionIds: ['s1'],
        aOptedIn: true,
        bOptedIn: true,
        aBlockedB: true,
      }).reason,
    ).toBe('blocked');
  });
});
