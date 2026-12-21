import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { hapticsEnabled as uiHapticsEnabled, setHapticsEnabled as setUiHapticsEnabled } from '@isangha/ui';

/**
 * Haptic choreography: named emotional patterns, not random buzzes.
 * Every pattern is a timed sequence so a bloom *feels* like opening,
 * a warning feels like two firm knocks, SOS feels like a heartbeat.
 * Web / unsupported = silent no-op. Globally mutable from settings.
 */
export const setHapticsEnabled = (v: boolean) => setUiHapticsEnabled(v);
export const hapticsEnabled = () => uiHapticsEnabled();

type Step = { at: number; run: () => Promise<void> };
const impact = (s: Haptics.ImpactFeedbackStyle) => () => Haptics.impactAsync(s);
const notify = (t: Haptics.NotificationFeedbackType) => () => Haptics.notificationAsync(t);
const select = () => Haptics.selectionAsync();
const { Light, Medium, Heavy, Soft, Rigid } = Haptics.ImpactFeedbackStyle;
const { Success, Error } = Haptics.NotificationFeedbackType;

export type HapticPattern =
  | 'tap' | 'select' | 'toggleOn' | 'toggleOff' | 'bloom' | 'success'
  | 'celebrate' | 'warning' | 'error' | 'heartbeat' | 'breathIn' | 'breathOut' | 'joinRoom' | 'leaveRoom'
  | 'send' | 'appreciate' | 'save' | 'donate' | 'sos';

const PATTERNS: Record<HapticPattern, Step[]> = {
  tap: [{ at: 0, run: impact(Light) }],
  select: [{ at: 0, run: select }],
  toggleOn: [{ at: 0, run: impact(Soft) }, { at: 70, run: impact(Light) }],
  toggleOff: [{ at: 0, run: impact(Light) }, { at: 70, run: impact(Soft) }],
  // Petals opening: soft -> light -> medium, rising like a bloom.
  bloom: [{ at: 0, run: impact(Soft) }, { at: 110, run: impact(Light) }, { at: 240, run: impact(Medium) }],
  success: [{ at: 0, run: notify(Success) }],
  celebrate: [
    { at: 0, run: impact(Soft) }, { at: 110, run: impact(Light) },
    { at: 240, run: impact(Medium) }, { at: 420, run: notify(Success) },
  ],
  warning: [{ at: 0, run: impact(Rigid) }, { at: 180, run: impact(Rigid) }],
  error: [{ at: 0, run: notify(Error) }],
  heartbeat: [{ at: 0, run: impact(Heavy) }, { at: 160, run: impact(Medium) }, { at: 700, run: impact(Heavy) }, { at: 860, run: impact(Medium) }],
  breathIn: [{ at: 0, run: impact(Soft) }],
  breathOut: [{ at: 0, run: impact(Light) }],
  joinRoom: [{ at: 0, run: impact(Soft) }, { at: 120, run: notify(Success) }],
  leaveRoom: [{ at: 0, run: impact(Light) }, { at: 120, run: impact(Soft) }],
  send: [{ at: 0, run: impact(Light) }],
  // Warm double-tap: gratitude, not a like-button buzz.
  appreciate: [{ at: 0, run: impact(Soft) }, { at: 90, run: impact(Light) }],
  save: [{ at: 0, run: select }],
  donate: [{ at: 0, run: impact(Soft) }, { at: 110, run: impact(Light) }, { at: 260, run: notify(Success) }],
  sos: [{ at: 0, run: impact(Heavy) }, { at: 160, run: impact(Medium) }, { at: 700, run: impact(Heavy) }, { at: 860, run: impact(Medium) }],
};

let timers: ReturnType<typeof setTimeout>[] = [];
export function playHaptic(pattern: HapticPattern) {
  if (!hapticsEnabled() || Platform.OS === 'web') return;
  timers.forEach(clearTimeout); timers = [];
  for (const step of PATTERNS[pattern]) {
    timers.push(setTimeout(() => { void step.run().catch(() => {}); }, step.at));
  }
}
