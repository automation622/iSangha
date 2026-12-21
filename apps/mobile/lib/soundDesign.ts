/**
 * Sound-design seam: tiny generated tones for micro-moments.
 * Web: WebAudio sine chimes (no assets). Native: silent until an
 * expo-audio dev build ships real samples — honest, never fake.
 * Pair with lib/haptics patterns of the same name.
 */
export type SoundMoment = 'tap' | 'bloom' | 'success' | 'celebrate' | 'breathIn' | 'breathOut' | 'joinRoom' | 'warning';
let enabled = true;
let volume = 0.5;
export const setSoundEnabled = (v: boolean) => { enabled = v; };
export const setSoundVolume = (v: number) => { volume = Math.min(1, Math.max(0, v)); };

/** [frequency Hz, start offset s, length s] — pentatonic, calm. */
const TONES: Record<SoundMoment, [number, number, number][]> = {
  tap: [[660, 0, 0.08]],
  bloom: [[392, 0, 0.5], [523.25, 0.12, 0.55], [659.25, 0.26, 0.7]],
  success: [[523.25, 0, 0.35], [783.99, 0.14, 0.5]],
  celebrate: [[392, 0, 0.5], [523.25, 0.12, 0.55], [659.25, 0.26, 0.6], [783.99, 0.42, 0.9]],
  breathIn: [[261.63, 0, 1.6]],
  breathOut: [[196, 0, 1.8]],
  joinRoom: [[440, 0, 0.4], [659.25, 0.16, 0.6]],
  warning: [[220, 0, 0.25], [220, 0.32, 0.25]],
};

let ctx: any = null;
export function playSound(moment: SoundMoment) {
  if (!enabled) return;
  const AC = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
  if (!AC) return; // native seam: silent until dev-build samples
  try {
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') void ctx.resume();
    const now = ctx.currentTime;
    for (const [freq, offset, len] of TONES[moment]) {
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + offset);
      gain.gain.linearRampToValueAtTime(volume * 0.12, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + len);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now + offset); osc.stop(now + offset + len + 0.05);
    }
  } catch { /* silent fallback */ }
}
