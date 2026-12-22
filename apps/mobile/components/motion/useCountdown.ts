import { useCallback, useEffect } from 'react';
import {
  useAnimatedReaction,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/**
 * Seconds countdown driven by the UI-thread frame clock.
 * The shared value is exact for visuals; `onTick` is called once per second
 * for the text label.
 *
 * Frame delta is clamped to 0.1s so returning from background (or a long
 * JS-thread stall) cannot make the countdown jump. The frame callback is
 * deactivated at zero and on unmount instead of spinning forever.
 */
export function useCountdown(totalSeconds: number, onTick: (secondsLeft: number) => void) {
  const seconds = useSharedValue(totalSeconds);
  const running = useSharedValue(true);

  const frame = useFrameCallback((frameInfo) => {
    'worklet';
    if (!running.value) return;
    const dt = Math.min((frameInfo.timeSincePreviousFrame ?? 0) / 1000, 0.1);
    if (dt <= 0) return;
    const next = Math.max(0, seconds.value - dt);
    seconds.value = next;
    if (next <= 0) running.value = false;
  });

  const stopFrame = useCallback(() => {
    frame.setActive(false);
  }, [frame]);

  // Stop the frame clock for real once we hit zero (running=false alone
  // still wakes the callback every frame).
  useAnimatedReaction(
    () => seconds.value <= 0,
    (atZero, previous) => {
      'worklet';
      if (atZero && !previous) scheduleOnRN(stopFrame);
    },
  );

  useAnimatedReaction(
    () => Math.ceil(seconds.value),
    (current, previous) => {
      'worklet';
      if (current !== previous) scheduleOnRN(onTick, current);
    },
  );

  useEffect(() => {
    return () => {
      frame.setActive(false);
    };
  }, [frame]);

  const reset = useCallback(
    (to: number = totalSeconds) => {
      seconds.value = to;
      running.value = true;
      frame.setActive(true);
    },
    [frame, running, seconds, totalSeconds],
  );

  return { seconds, reset };
}
