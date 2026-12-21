import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export type HapticKind = 'selection' | 'light' | 'medium' | 'success' | 'warning';

/** One global off-switch for every haptic in the app (UI primitives + choreography). */
let enabled = true;
const listeners = new Set<(v:boolean)=>void>();
export function setHapticsEnabled(v:boolean){ enabled=v; listeners.forEach(fn=>fn(v)); }
export function hapticsEnabled(){ return enabled; }
export function subscribeHaptics(fn:(v:boolean)=>void){ listeners.add(fn); return ()=>{listeners.delete(fn)}; }

export function haptic(kind: HapticKind): void {
  if (!enabled || Platform.OS === 'web') return;
  try {
    switch (kind) {
      case 'selection': void Haptics.selectionAsync(); break;
      case 'light': void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); break;
      case 'medium': void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); break;
      case 'success': void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); break;
      case 'warning': void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); break;
    }
  } catch { /* no-op */ }
}
