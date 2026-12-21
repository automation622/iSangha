import { hapticsEnabled, playHaptic, setHapticsEnabled, type HapticPattern } from './haptics';
import { playSound, setSoundEnabled, setSoundVolume, soundEnabled, soundVolume, type SoundMoment } from './soundDesign';
import { safeGetItem, safeSetItem } from './safeStorage';

/**
 * One call for every semantic moment: paired haptic choreography +
 * pentatonic sound, each gated by its own Settings > Feel switch.
 *
 * Sound is deliberately NOT on every tap — PressableScale already gives
 * light haptics for ordinary presses. `feedback()` is for moments with
 * meaning: success, bloom, join/leave, breath, SOS, donate, send.
 * Native sound stays silent until expo-audio samples ship (see
 * soundDesign); haptics are real on device, no-op on web.
 */
export type FeedbackMoment = HapticPattern & SoundMoment;

const HAPTICS_KEY = 'isangha-haptics';
const SOUND_KEY = 'isangha-sound';
const VOLUME_KEY = 'isangha-sound-volume';

let lastAt = 0;
/** Min gap so explicit moment + success toast never stack two chimes. Safety moments always play. */
export function feedback(moment: FeedbackMoment) {
  const now = Date.now();
  const urgent = moment === 'sos' || moment === 'error' || moment === 'warning' || moment === 'heartbeat';
  if (!urgent && now - lastAt < 450) return;
  lastAt = now;
  playHaptic(moment);
  playSound(moment);
}

export type FeedbackPrefs = { haptics: boolean; sound: boolean; volume: number };

export function getFeedbackPrefs(): FeedbackPrefs {
  return { haptics: hapticsEnabled(), sound: soundEnabled(), volume: soundVolume() };
}

/** Apply + persist. Turning a channel on previews it so the switch proves itself. */
export function setFeedbackPref(patch: Partial<FeedbackPrefs>, preview = true) {
  if (patch.haptics != null) {
    setHapticsEnabled(patch.haptics);
    void safeSetItem(HAPTICS_KEY, patch.haptics ? '1' : '0');
    if (patch.haptics && preview) playHaptic('toggleOn');
  }
  if (patch.sound != null) {
    setSoundEnabled(patch.sound);
    void safeSetItem(SOUND_KEY, patch.sound ? '1' : '0');
    if (patch.sound && preview) playSound('bloom');
  }
  if (patch.volume != null) {
    setSoundVolume(patch.volume);
    void safeSetItem(VOLUME_KEY, String(soundVolume()));
  }
}

let loaded = false;
/** Restore Feel switches at startup (called once from root layout). */
export async function loadFeedbackPrefs(): Promise<FeedbackPrefs> {
  if (!loaded) {
    loaded = true;
    const [h, s, v] = await Promise.all([safeGetItem(HAPTICS_KEY), safeGetItem(SOUND_KEY), safeGetItem(VOLUME_KEY)]);
    if (h != null) setHapticsEnabled(h !== '0');
    if (s != null) setSoundEnabled(s !== '0');
    const vol = v == null ? NaN : Number(v);
    if (Number.isFinite(vol)) setSoundVolume(vol);
  }
  return getFeedbackPrefs();
}
