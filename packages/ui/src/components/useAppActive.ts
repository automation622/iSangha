import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Looping UI primitives (skeleton sweep, caret blink, glow pulse)
 * pause while the app is backgrounded; they resume on foreground.
 * Screen-focus gating lives in the app layer (useAnimationActive),
 * since this package has no navigation dependency.
 */
export function useAppActive(): boolean {
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    return () => sub.remove();
  }, []);
  return active;
}
