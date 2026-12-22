import { LotusBloom } from './LotusBloom';
import { CoachVoiceOrb, type CoachVoiceOrbState } from './BreathingOrb';
import { useTheme } from '../../lib/theme';
import {
  RIVE_ASSETS,
  coachStateIndex,
  lotusStateIndex,
  riveMotionAdapter,
  type LotusMotionState,
} from '../../lib/riveMotion';

/**
 * Rive-ready lotus. Renders the registered Rive adapter when a dev
 * build provides one; otherwise the existing LotusBloom, so the
 * moment is identical today and upgrades in place when .riv lands.
 */
export function RiveLotus({
  size = 120,
  state = 'blooming',
  playKey = 0,
}: {
  size?: number;
  state?: LotusMotionState;
  playKey?: number;
}) {
  const { reduceMotion } = useTheme();
  const adapter = riveMotionAdapter();
  if (adapter) {
    const Lotus = adapter.Lotus;
    return (
      <Lotus
        asset={RIVE_ASSETS.lotus}
        state={state}
        stateIndex={lotusStateIndex(state)}
        size={size}
        reduceMotion={reduceMotion}
        playKey={playKey}
        accessibilityLabel="Lotus blooming"
      />
    );
  }
  return <LotusBloom size={size} celebrate={state === 'celebrating'} playKey={playKey} />;
}

/** Rive-ready coach orb; falls back to the existing CoachVoiceOrb. */
export function RiveCoachOrb({
  size = 132,
  state,
}: {
  size?: number;
  state: CoachVoiceOrbState;
}) {
  const { reduceMotion } = useTheme();
  const adapter = riveMotionAdapter();
  if (adapter) {
    const CoachOrb = adapter.CoachOrb;
    return (
      <CoachOrb
        asset={RIVE_ASSETS.coach}
        state={state}
        stateIndex={coachStateIndex(state)}
        size={size}
        reduceMotion={reduceMotion}
        accessibilityLabel={`Coach is ${state}`}
      />
    );
  }
  return <CoachVoiceOrb size={size} state={state} />;
}
