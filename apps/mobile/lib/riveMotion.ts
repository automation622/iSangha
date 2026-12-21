import type { ComponentType } from 'react';

/**
 * Rive motion seam — interactive lotus + coach state machines.
 *
 * Why Rive (2026 stack decision): the lotus and coach orb are not
 * playback illustrations, they are state machines (idle / listening /
 * thinking / speaking; bud / bloom / celebrate). Rive's runtime is
 * built for exactly that, with designer-owned art driven by typed
 * inputs. Lottie was removed: zero usages, zero assets, and playback-
 * only — everything it would have done is already covered better by
 * Reanimated/Skia code, and interactive moments belong to Rive.
 *
 * Real path (dev build): a native module wrapping rive-react-native
 * registers an adapter via registerRiveMotionAdapter() and ships the
 * .riv assets named in RIVE_ASSETS. Expo Go cannot load the Rive
 * native runtime, so registration only happens in a dev build.
 *
 * Fallback path (default today): no adapter registered, so
 * RiveLotus / RiveCoachOrb render the existing LotusBloom /
 * CoachVoiceOrb. Same props, same states — the screens never change
 * when the .riv art lands, only the renderer does.
 */

export type LotusMotionState = 'bud' | 'blooming' | 'celebrating' | 'calm';
export type CoachMotionState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface RiveAssetSpec {
  /** Logical id the adapter maps to a bundled .riv file. */
  id: 'isangha-lotus' | 'isangha-coach-orb';
  artboard: string;
  stateMachine: string;
  /** Input contract the .riv file must expose. */
  inputs: {
    /** Number input: index into the state list below. */
    state: string;
    /** Boolean input: freeze to a calm static frame. */
    reduceMotion: string;
    /** Trigger input: replay the bloom/celebration. */
    replay?: string;
  };
  states: readonly string[];
}

export const RIVE_ASSETS: Record<'lotus' | 'coach', RiveAssetSpec> = {
  lotus: {
    id: 'isangha-lotus',
    artboard: 'Lotus',
    stateMachine: 'LotusSM',
    inputs: { state: 'lotusState', reduceMotion: 'reduceMotion', replay: 'bloom' },
    states: ['bud', 'blooming', 'celebrating', 'calm'],
  },
  coach: {
    id: 'isangha-coach-orb',
    artboard: 'CoachOrb',
    stateMachine: 'CoachSM',
    inputs: { state: 'coachState', reduceMotion: 'reduceMotion' },
    states: ['idle', 'listening', 'thinking', 'speaking'],
  },
};

export interface RiveMotionRenderProps {
  asset: RiveAssetSpec;
  /** Index into asset.states for the number input. */
  stateIndex: number;
  state: string;
  size: number;
  reduceMotion: boolean;
  /** Increment to fire the replay trigger, where the asset has one. */
  playKey?: number;
  accessibilityLabel: string;
}

/**
 * Native adapter contract. A dev-build module registers a component
 * that renders the .riv asset and drives its state-machine inputs
 * from these props. It must render nothing harmful if the asset is
 * missing — the wrapper only mounts it when registered.
 */
export interface RiveMotionAdapter {
  Lotus: ComponentType<RiveMotionRenderProps>;
  CoachOrb: ComponentType<RiveMotionRenderProps>;
}

let registeredAdapter: RiveMotionAdapter | null = null;

export function registerRiveMotionAdapter(adapter: RiveMotionAdapter | null): void {
  registeredAdapter = adapter;
}

export function riveMotionAdapter(): RiveMotionAdapter | null {
  return registeredAdapter;
}

export function riveMotionConfigured(): boolean {
  return registeredAdapter !== null;
}

export function lotusStateIndex(state: LotusMotionState): number {
  return RIVE_ASSETS.lotus.states.indexOf(state);
}

export function coachStateIndex(state: CoachMotionState): number {
  return RIVE_ASSETS.coach.states.indexOf(state);
}
