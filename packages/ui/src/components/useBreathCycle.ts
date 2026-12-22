import { useEffect, useState } from 'react';
import { Easing, useSharedValue, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme';
import { useAppActive } from './useAppActive';

export type BreathPhase = 'inhale' | 'hold' | 'exhale';
export interface BreathPattern {
  inhale: number;
  hold: number;
  exhale: number;
}

export function useBreathCycle(pattern: BreathPattern, running: boolean) {
  const { reduceMotion, motion } = useTheme();
  const appActive = useAppActive();
  const progress = useSharedValue(0);
  const [phase, setPhase] = useState<BreathPhase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(pattern.inhale);

  useEffect(() => {
    if (!running || !appActive) return;
    let cancelled = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    let phaseTimer: ReturnType<typeof setTimeout> | undefined;

    const runPhase = (p: BreathPhase, next: () => void) => {
      if (cancelled) return;
      setPhase(p);
      const secs = pattern[p === 'hold' ? 'hold' : p];
      setSecondsLeft(secs);
      timer = setInterval(() => {
        setSecondsLeft((s) => Math.max(0, s - 1));
      }, 1000);
      if (p === 'inhale') {
        progress.value = reduceMotion
          ? 1
          : withTiming(1, { duration: pattern.inhale * 1000, easing: Easing.inOut(Easing.sin) });
      } else if (p === 'exhale') {
        progress.value = reduceMotion
          ? 0
          : withTiming(0, { duration: pattern.exhale * 1000, easing: Easing.inOut(Easing.sin) });
      } else {
        progress.value = 1;
      }
      phaseTimer = setTimeout(() => {
        if (timer) clearInterval(timer);
        next();
      }, secs * 1000);
    };

    const loop = () => {
      runPhase('inhale', () => {
        if (pattern.hold > 0) {
          runPhase('hold', () => runPhase('exhale', loop));
        } else {
          runPhase('exhale', loop);
        }
      });
    };
    loop();
    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      if (phaseTimer) clearTimeout(phaseTimer);
    };
  }, [appActive, pattern.exhale, pattern.hold, pattern.inhale, progress, reduceMotion, running]);

  return { progress, phase, secondsLeft };
}