import { useCallback } from 'react';
import {
  runOnJS,
  useAnimatedReaction,
  useFrameCallback,
  useSharedValue,
} from 'react-native-reanimated';

/**
 * Seconds countdown driven by the UI-thread frame clock.
 * The shared value is exact for visuals; `onTick` is called once per second
 * for the text label.
 */
export function useCountdown(totalSeconds: number, onTick: (secondsLeft: number) => void) {
  const seconds = useSharedValue(totalSeconds);
  const running = useSharedValue(true);

  useFrameCallback((frame) => {
    'worklet';
    if (!running.value) return;
    const dt = (frame.timeSincePreviousFrame ?? 0) / 1000;
    if (dt <= 0) return;
    const next = Math.max(0, seconds.value - dt);
    seconds.value = next;
    if (next <= 0) running.value = false;
  });

  useAnimatedReaction(
    () => Math.ceil(seconds.value),
    (current, previous) => {
      'worklet';
      if (current !== previous) runOnJS(onTick)(current);
    },
  );

  const reset = useCallback(
    (to: number = totalSeconds) => {
      seconds.value = to;
      running.value = true;
    },
    [running, seconds, totalSeconds],
  );

  return { seconds, reset };
}
