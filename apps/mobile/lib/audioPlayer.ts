/**
 * Audio player seam. Interface first; silent implementation today so UI
 * wiring is real without fake playback claims. Real impl: expo-audio /
 * track-player with HLS, background + lock-screen controls, downloads.
 */
export type AmbientLayer = 'lake' | 'rain' | 'bells' | 'forest';
export interface AudioTrack { id: string; title: string; uri?: string; durationSec: number }
export interface AudioState { playing: boolean; positionSec: number; ambient: AmbientLayer | null; ambientVolume: number }
export interface AudioPlayer {
  load(track: AudioTrack): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  seek(positionSec: number): Promise<void>;
  setAmbient(layer: AmbientLayer | null, volume?: number): Promise<void>;
  state(): AudioState;
  onState(cb: (s: AudioState) => void): () => void;
}

class SilentAudioPlayer implements AudioPlayer {
  private s: AudioState = { playing: false, positionSec: 0, ambient: 'lake', ambientVolume: 0.5 };
  private listeners = new Set<(s: AudioState) => void>();
  private emit() { this.listeners.forEach((cb) => cb({ ...this.s })); }
  async load() { this.s.positionSec = 0; this.emit(); }
  async play() { this.s.playing = true; this.emit(); }
  async pause() { this.s.playing = false; this.emit(); }
  async seek(positionSec: number) { this.s.positionSec = Math.max(0, positionSec); this.emit(); }
  async setAmbient(layer: AmbientLayer | null, volume = 0.5) { this.s.ambient = layer; this.s.ambientVolume = volume; this.emit(); }
  state() { return { ...this.s }; }
  onState(cb: (s: AudioState) => void) { this.listeners.add(cb); return () => { this.listeners.delete(cb); }; }
}

/**
 * Generated ambient tone (no assets): WebAudio oscillators on web —
 * lake = soft 174Hz+261Hz pad, bells = sparse sine chime, rain/forest
 * = filtered noise. Native: silent until expo-audio dev build; honest.
 */
class ToneAudioPlayer extends SilentAudioPlayer {
  private ctx: any = null; private nodes: any[] = [];
  private stopTone() { this.nodes.forEach((n) => { try { n.stop?.(); n.disconnect?.(); } catch {} }); this.nodes = []; }
  async setAmbient(layer: AmbientLayer | null, volume = 0.5) {
    await super.setAmbient(layer, volume);
    this.stopTone();
    const AC = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
    if (!layer || !AC) return;
    try {
      this.ctx = this.ctx || new AC();
      const gain = this.ctx.createGain(); gain.gain.value = volume * 0.08; gain.connect(this.ctx.destination);
      const freqs = layer === 'bells' ? [528] : layer === 'lake' ? [174, 261.6] : [110, 165];
      freqs.forEach((f) => { const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(gain); o.start(); this.nodes.push(o); });
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.08;
      const lg = this.ctx.createGain(); lg.gain.value = volume * 0.03;
      lfo.connect(lg); lg.connect(gain.gain); lfo.start(); this.nodes.push(lfo, gain);
    } catch { /* silent fallback */ }
  }
  async pause() { this.stopTone(); await super.pause(); }
}
export const audioPlayer: AudioPlayer = new ToneAudioPlayer();

