import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  type SharedValue,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { GlowOrb, Text, useBreathCycle, type BreathPattern } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { LogoMark } from '../brand/LogoMark';
import { SkiaCoachOrb } from './SkiaCoachOrb';

export type CoachVoiceOrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

const IDLE_BREATH_MS = 4000;

export interface BreathingOrbProps {
  size?: number;
  pattern: BreathPattern;
  running: boolean;
  paused: boolean;
  complete?: boolean;
  /** External session clock: when supplied, breath is driven by the
   *  caller's single frame clock instead of an internal cycle. */
  externalProgress?: SharedValue<number>;
  externalPhase?: string;
  externalSecondsLeft?: number;
}

const PHASE_LABEL: Record<string, string> = {
  inhale: 'Breathe in',
  hold: 'Hold',
  exhale: 'Breathe out',
};

export function BreathingOrb({ size = 240, pattern, running, paused, complete, externalProgress, externalPhase, externalSecondsLeft }: BreathingOrbProps) {
  const { immersive, reduceMotion } = useTheme();
  const active = running && !paused && !complete;
  const internal = useBreathCycle(pattern, active && !externalProgress);
  const progress = externalProgress ?? internal.progress;
  const phase = externalPhase ?? internal.phase;
  const secondsLeft = externalSecondsLeft ?? internal.secondsLeft;

  useEffect(() => () => { if (!externalProgress) cancelAnimation(progress); }, [externalProgress, progress]);
  const label = paused ? 'Paused' : complete ? '' : PHASE_LABEL[phase] ?? '';

  return (
    <View style={{ alignItems: 'center', gap: 12 }} accessibilityLabel="Breathing guide">
      <View style={{ position: 'relative' }}>
        <GlowOrb
          size={size}
          mode={active && !reduceMotion ? 'breathe' : 'static'}
          progress={progress}
          tone="immersive"
        />
        {complete ? (
          <View style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="checkmark" size={48} color={immersive.text as string} />
          </View>
        ) : null}
      </View>
      {label ? (
        <Text variant="title2" tone="immersive">
          {label}
        </Text>
      ) : null}
      {active ? (
        <Text variant="footnote" tone="immersiveSecondary">
          {secondsLeft}s
        </Text>
      ) : null}
    </View>
  );
}

function isLowEndAndroid() {
  return Platform.OS === 'android' && (typeof Platform.Version !== 'number' || Platform.Version < 31);
}

export interface CoachVoiceOrbProps {
  size?: number;
  state: CoachVoiceOrbState;
}


const WAVE_BARS = 5;
const WAVE_BASE_HEIGHT = 4;
const WAVE_STAGGER_MS = 80;

function WaveformBar({
  index,
  state,
  calm,
  color,
}: {
  index: number;
  state: CoachVoiceOrbState;
  calm: boolean;
  color: string;
}) {
  const scaleY = useSharedValue(1);
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    if (calm || (state !== 'speaking' && state !== 'listening')) {
      cancelAnimation(scaleY);
      cancelAnimation(opacity);
      scaleY.value = withTiming(1, { duration: 160 });
      opacity.value = withTiming(state === 'thinking' ? 0.25 : 0.35, { duration: 160 });
      return;
    }
    const speaking = state === 'speaking';
    // Speaking: 4 -> 18px over a 600ms loop. Listening: 4 -> 8px over 1200ms.
    const peak = speaking ? 18 / WAVE_BASE_HEIGHT : 8 / WAVE_BASE_HEIGHT;
    const half = speaking ? 300 : 600;
    scaleY.value = withDelay(
      index * WAVE_STAGGER_MS,
      withRepeat(
        withSequence(
          withTiming(peak, { duration: half, easing: Easing.inOut(Easing.quad) }),
          withTiming(1, { duration: half, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        false,
      ),
    );
    opacity.value = withTiming(1, { duration: 160 });
    return () => {
      cancelAnimation(scaleY);
      cancelAnimation(opacity);
    };
  }, [calm, index, opacity, scaleY, state]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scaleY: scaleY.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: 3,
          height: WAVE_BASE_HEIGHT,
          borderRadius: 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

function CoachWaveform({
  state,
  calm,
  color,
}: {
  state: CoachVoiceOrbState;
  calm: boolean;
  color: string;
}) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        height: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
      }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {Array.from({ length: WAVE_BARS }, (_, i) => (
        <WaveformBar key={i} index={i} state={state} calm={calm} color={color} />
      ))}
    </View>
  );
}

/** AI coach voice orb — calm state machine with Android / reduced-motion fallbacks. */
export function CoachVoiceOrb({ size = 132, state }: CoachVoiceOrbProps) {
  const { colors, motion, reduceMotion } = useTheme();
  const scale = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.45);
  const pulseOpacity = useSharedValue(0.55);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0.3);

  const lowEnd = isLowEndAndroid();
  const calm = reduceMotion || lowEnd;

  useEffect(() => {
    scale.value = withSpring(
      state === 'listening' ? 1.06 : state === 'speaking' ? 1.04 : state === 'thinking' ? 0.98 : 1,
      motion.spring.gentle,
    );
  }, [motion.spring.gentle, scale, state]);

  useEffect(() => {
    if (calm) {
      ringScale.value = 1;
      ringOpacity.value = state === 'thinking' ? 0.25 : state === 'idle' ? 0.35 : 0.55;
      ring2Scale.value = 1;
      ring2Opacity.value = state === 'thinking' ? 0.25 : 0.3;
      pulseOpacity.value = 0.5;
      return;
    }
    if (state === 'idle') {
      ringScale.value = withRepeat(
        withTiming(1.12, { duration: IDLE_BREATH_MS / 2, easing: Easing.bezier(0.45, 0.05, 0.55, 0.95) }),
        -1,
        true,
      );
      ringOpacity.value = withRepeat(
        withTiming(0.2, { duration: IDLE_BREATH_MS / 2, easing: Easing.bezier(0.45, 0.05, 0.55, 0.95) }),
        -1,
        true,
      );
      ring2Scale.value = withDelay(
        600,
        withRepeat(
          withTiming(1.12, { duration: IDLE_BREATH_MS / 2, easing: Easing.bezier(0.45, 0.05, 0.55, 0.95) }),
          -1,
          true,
        ),
      );
      ring2Opacity.value = withDelay(
        600,
        withRepeat(
          withTiming(0.12, { duration: IDLE_BREATH_MS / 2, easing: Easing.bezier(0.45, 0.05, 0.55, 0.95) }),
          -1,
          true,
        ),
      );
      pulseOpacity.value = 0.5;
      return () => {
        cancelAnimation(ring2Scale);
        cancelAnimation(ring2Opacity);
      };
    }
    ringScale.value = withSpring(state === 'speaking' ? 1.08 : 1.02, motion.spring.gentle);
    ringOpacity.value = withTiming(state === 'thinking' ? 0.25 : 0.5, {
      duration: state === 'thinking' ? 800 : motion.duration.fast,
    });
    ring2Scale.value = withDelay(
      600,
      withSpring(state === 'speaking' ? 1.14 : state === 'listening' ? 1.08 : 1.02, motion.spring.gentle),
    );
    ring2Opacity.value = withDelay(
      600,
      withTiming(state === 'thinking' ? 0.25 : 0.35, {
        duration: state === 'thinking' ? 800 : motion.duration.fast,
      }),
    );
    if (state === 'speaking' || state === 'listening') {
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.85, { duration: 360, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.45, { duration: 360, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
        true,
      );
    } else {
      pulseOpacity.value = withTiming(0.4, { duration: 200 });
    }
    return () => {
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
      cancelAnimation(ring2Scale);
      cancelAnimation(ring2Opacity);
      cancelAnimation(pulseOpacity);
    };
  }, [
    calm,
    motion.duration.fast,
    motion.spring.gentle,
    pulseOpacity,
    ring2Opacity,
    ring2Scale,
    ringOpacity,
    ringScale,
    state,
  ]);

  useEffect(
    () => () => {
      cancelAnimation(scale);
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
      cancelAnimation(ring2Scale);
      cancelAnimation(ring2Opacity);
      cancelAnimation(pulseOpacity);
    },
    [pulseOpacity, ring2Opacity, ring2Scale, ringOpacity, ringScale, scale],
  );

  const coreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: scale.value * 1.06 }],
  }));

  const accent = colors.accent as string;

  if (lowEnd || reduceMotion) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: 2,
              borderColor: accent,
            },
            ringStyle,
          ]}
        />
        <Animated.View
          style={[
            {
              width: size * 0.52,
              height: size * 0.52,
              borderRadius: size * 0.26,
              backgroundColor: colors.accentSoft as string,
              borderWidth: 1,
              borderColor: accent,
            },
            coreStyle,
          ]}
        >
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} accessible={false}><LogoMark size={size * 0.38} variant="onDark" /></View>
        </Animated.View>
        <CoachWaveform state={state} calm={calm} color="#FFFFFF" />
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 1.5,
            borderColor: accent,
          },
          ringStyle,
        ]}
      />
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: size * 0.9,
            height: size * 0.9,
            borderRadius: size * 0.45,
            borderWidth: 1,
            borderColor: accent,
          },
          ring2Style,
        ]}
      />
      {!lowEnd ? (
        <Animated.View
          style={[
            {
              position: 'absolute',
              width: size * 0.82,
              height: size * 0.82,
              borderRadius: size * 0.41,
              backgroundColor: colors.accentSoft as string,
            },
            pulseStyle,
          ]}
        />
      ) : null}
      <Animated.View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, coreStyle]}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <Defs>
            <RadialGradient id="voiceCore" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} />
              <Stop offset="0.65" stopColor="#BFD0FF" stopOpacity={0.9} />
              <Stop offset="1" stopColor={accent} stopOpacity={0.92} />
            </RadialGradient>
          </Defs>
          <Circle cx={size / 2} cy={size / 2} r={size * 0.38} fill="url(#voiceCore)" />
        </Svg>
        <View style={{ width: size * 0.76, height: size * 0.76, borderRadius: size * 0.38, borderWidth: 1, borderColor: 'rgba(191,208,255,0.65)', backgroundColor: 'rgba(15,30,75,0.72)', alignItems: 'center', justifyContent: 'center' }} accessible={false}><LogoMark size={size * 0.52} variant="onDark" /></View>
      </Animated.View>
      {Platform.OS !== 'web' ? (
        <SkiaCoachOrb size={size} state={state} />
      ) : (
        <CoachWaveform state={state} calm={calm} color="#FFFFFF" />
      )}
    </View>
  );
}