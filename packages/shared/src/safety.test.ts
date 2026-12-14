import { describe, expect, it } from 'vitest';
import {
  SOS_LISTENER_COUNTDOWN_SECONDS,
  activeStrikes,
  advanceSosListenerFlow,
  concernReflectionSignal,
  containsCrisisLanguage,
  evaluateStrikes,
  initialSosFlow,
  strikeEffectForCount,
  warningCardCopy,
} from './safety';

describe('strike ledger', () => {
  const base = '2026-12-01T12:00:00.000Z';
  const entries = [
    { id: '1', userId: 'u9', reason: 'simulated_ai' as const, createdAt: '2026-12-01T10:00:00.000Z' },
    { id: '2', userId: 'u9', reason: 'host_report' as const, createdAt: '2026-12-01T11:00:00.000Z' },
    { id: '3', userId: 'u9', reason: 'peer_report' as const, createdAt: '2026-12-01T11:30:00.000Z' },
    {
      id: 'old',
      userId: 'u9',
      reason: 'guidelines' as const,
      createdAt: '2026-10-01T12:00:00.000Z',
    },
  ];

  it('expires strikes after 30 days', () => {
    expect(activeStrikes(entries, 'u9', base)).toHaveLength(3);
  });

  it('maps 1 → warn, 2 → mute, 3 → remove', () => {
    expect(strikeEffectForCount(1)).toMatchObject({ kind: 'warning', level: 1 });
    expect(strikeEffectForCount(2)).toMatchObject({
      kind: 'warning',
      level: 2,
      muteMinutes: 10,
    });
    expect(strikeEffectForCount(3)).toMatchObject({ kind: 'removed', banHours: 24 });
    expect(evaluateStrikes(entries, 'u9', base).kind).toBe('removed');
  });

  it('warning copy names the level', () => {
    expect(warningCardCopy(1).footer).toContain('1 of 3');
    expect(warningCardCopy(2).footer).toContain('2 of 3');
    expect(warningCardCopy(3).footer).toContain('3 of 3');
  });
});

describe('concern reflection signal', () => {
  it('flags review when multiple peers tap Concern — never auto-strikes', () => {
    const signal = concernReflectionSignal({
      sessionId: 's1',
      subjectId: 'u9',
      reflections: [
        { sessionId: 's1', subjectId: 'u9', quick: 'concern', raterId: 'u1' },
        { sessionId: 's1', subjectId: 'u9', quick: 'concern', raterId: 'u2' },
        { sessionId: 's1', subjectId: 'u9', quick: 'okay', raterId: 'u3' },
      ],
    });
    expect(signal.reviewNeeded).toBe(true);
    expect(signal.concernCount).toBe(2);
  });
});

describe('crisis terms', () => {
  it('detects crisis language case-insensitively', () => {
    expect(containsCrisisLanguage('I want to hurt myself')).toBe(true);
    expect(containsCrisisLanguage('feeling a bit tired')).toBe(false);
  });
});

describe('SOS listener flow', () => {
  it('starts on crisis resources, then countdown, then listener', () => {
    let s = initialSosFlow();
    expect(s.phase).toBe('resources');
    s = advanceSosListenerFlow(s, {});
    expect(s.phase).toBe('countdown');
    expect(s.countdownSecondsLeft).toBe(SOS_LISTENER_COUNTDOWN_SECONDS);
    s = advanceSosListenerFlow(s, { forceAnswer: true });
    expect(s.phase).toBe('listener_joining');
    expect(s.listenerName).toBe('Maya');
  });

  it('falls back to crisis lines on timeout', () => {
    let s = advanceSosListenerFlow(initialSosFlow(), {});
    s = advanceSosListenerFlow(s, { forceTimeout: true });
    expect(s.phase).toBe('fallback');
  });
});
