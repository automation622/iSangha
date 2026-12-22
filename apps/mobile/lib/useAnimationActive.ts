import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';

/**
 * Offscreen work stops (optimize-web-animations, adapted to RN):
 * looping animations should only run while their screen is focused
 * AND the app is foregrounded. Tab screens stay mounted after first
 * visit, so without this gate aurora/orb/typing loops keep burning
 * UI-thread frames on screens nobody is looking at.
 *
 * Pass { focus: false } for shell chrome mounted in a layout
 * (e.g. LiveRoomPill) that is visible across tabs — AppState only.
 */
export function useAnimationActive(opts?: { focus?: boolean }): boolean {
  const trackFocus = opts?.focus ?? true;
  const [focused, setFocused] = useState(!trackFocus);
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');

  useFocusEffect(
    useCallback(() => {
      if (!trackFocus) return;
      setFocused(true);
      return () => setFocused(false);
    }, [trackFocus]),
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);

  return focused && appActive;
}
