import { useCallback, useEffect, useRef } from 'react';
import {
  useAnimatedReaction,
  useFrameCallback,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import type { BreathPattern, BreathPhase } from '@isangha/ui';

/**
 * One UI-thread frame clock for the whole practice session.
 *
 * A single useFrameCallback advances elapsed time; ring progress, breath
 * progress/phase, and the countdown numeral all derive from that one
 * elapsed shared value, so they can never drift apart. JS is only notified
 * on breath-phase boundaries (for haptics/label) and at completion —
 * never per second, never per frame.
 *
 * Frame delta is clamped to 0.1s so returning from background cannot make
 * the session jump. Pause freezes elapsed, so ring, breath, and numeral
 * freeze together.
 */
export interface SessionClock {
  /** Seconds remaining, exact (fractional) for ring/numeral derivation. */
  remaining: SharedValue<number>;
  /** Total session seconds (grows with +1 minute). */
  total: SharedValue<number>;
  /** Breath progress 0 (exhaled) -> 1 (inhaled), sine-eased. */
  breathProgress: SharedValue<number>;
  /** Add seconds to both remaining and total (e.g. +60). */
  addSeconds: (secs: number) => void;
  /** Reset elapsed to zero for a new day/session length. */
  reset: (totalSeconds: number) => void;
}

export function useSessionClock({
  totalSeconds,
  pattern,
  running,
  reduceMotion,
  onBreathPhase,
  onBreathSecond,
  onComplete,
}: {
  totalSeconds: number;
  pattern: BreathPattern;
  running: boolean;
  reduceMotion: boolean;
  onBreathPhase: (phase: BreathPhase, secondsLeftInPhase: number) => void;
  onBreathSecond?: (secondsLeftInPhase: number) => void;
  onComplete: () => void;
}): SessionClock {
  const elapsed = useSharedValue(0);
  const total = useSharedValue(totalSeconds);
  const remaining = useSharedValue(totalSeconds);
  const breathProgress = useSharedValue(0);
  const breathPhaseIndex = useSharedValue(0); // 0 inhale, 1 hold, 2 exhale
  const breathSecondsLeft = useSharedValue(pattern.inhale);
  const active = useSharedValue(false);
  const completed = useSharedValue(false);

  const inhale = pattern.inhale;
  const hold = pattern.hold;
  const exhale = pattern.exhale;

  const frame = useFrameCallback((frameInfo) => {
    'worklet';
    if (!active.value || completed.value) return;
    const dt = Math.min((frameInfo.timeSincePreviousFrame ?? 0) / 1000, 0.1);
    if (dt <= 0) return;
    elapsed.value += dt;

    const left = Math.max(0, total.value - elapsed.value);
    remaining.value = left;

    // Breath derivation from the same elapsed clock.
    const cycle = inhale + hold + exhale;
    const t = cycle > 0 ? elapsed.value % cycle : 0;
    let phaseIndex = 0;
    let progress = 0;
    if (t < inhale) {
      phaseIndex = 0;
      const p = inhale > 0 ? t / inhale : 1;
      progress = 0.5 - 0.5 * Math.cos(Math.PI * p); // sine ease in-out
    } else if (t < inhale + hold) {
      phaseIndex = 1;
      progress = 1;
    } else {
      phaseIndex = 2;
      const p = exhale > 0 ? (t - inhale - hold) / exhale : 1;
      progress = 0.5 + 0.5 * Math.cos(Math.PI * p);
    }
    breathProgress.value = reduceMotion ? (phaseIndex === 2 ? 0 : 1) : progress;
    breathPhaseIndex.value = phaseIndex;
    const phaseEnd = phaseIndex === 0 ? inhale : phaseIndex === 1 ? inhale + hold : cycle;
    breathSecondsLeft.value = Math.max(0, phaseEnd - t);

    if (left <= 0) {
      completed.value = true;
      active.value = false;
    }
  });

  // Keep the frame callback awake only while running.
  useEffect(() => {
    active.value = running;
    frame.setActive(running);
  }, [active, frame, running]);

  useEffect(() => {
    return () => {
      frame.setActive(false);
    };
  }, [frame]);

  const phaseNames: BreathPhase[] = ['inhale', 'hold', 'exhale'];
  const phaseDurations = [inhale, hold, exhale];
  const onPhaseRef = useRef(onBreathPhase);
  onPhaseRef.current = onBreathPhase;
  const notifyPhase = useCallback(
    (index: number) => {
      onPhaseRef.current(phaseNames[index] ?? 'inhale', phaseDurations[index] ?? inhale);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [inhale, hold, exhale],
  );

  const onSecondRef = useRef(onBreathSecond);
  onSecondRef.current = onBreathSecond;
  const notifySecond = useCallback((secs: number) => {
    onSecondRef.current?.(secs);
  }, []);

  useAnimatedReaction(
    () => Math.ceil(breathSecondsLeft.value),
    (current, previous) => {
      'worklet';
      if (previous !== null && current !== previous && active.value) {
        scheduleOnRN(notifySecond, current);
      }
    },
  );

  useAnimatedReaction(
    () => breathPhaseIndex.value,
    (current, previous) => {
      'worklet';
      if (previous !== null && current !== previous) {
        scheduleOnRN(notifyPhase, current);
      }
    },
  );

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const notifyComplete = useCallback(() => {
    frame.setActive(false);
    onCompleteRef.current();
  }, [frame]);

  useAnimatedReaction(
    () => completed.value,
    (done, previous) => {
      'worklet';
      if (done && !previous) scheduleOnRN(notifyComplete);
    },
  );

  const addSeconds = useCallback(
    (secs: number) => {
      total.value += secs;
      remaining.value = Math.max(0, total.value - elapsed.value);
    },
    [elapsed, remaining, total],
  );

  const reset = useCallback(
    (nextTotal: number) => {
      elapsed.value = 0;
      total.value = nextTotal;
      remaining.value = nextTotal;
      breathProgress.value = 0;
      breathPhaseIndex.value = 0;
      completed.value = false;
    },
    [breathPhaseIndex, breathProgress, completed, elapsed, remaining, total],
  );

  return { remaining, total, breathProgress, addSeconds, reset };
}
