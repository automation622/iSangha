import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { GlowOrb, Text, useBreathCycle, type BreathPattern } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export type CoachVoiceOrbState = 'idle' | 'listening' | 'thinking' | 'speaking';

const IDLE_BREATH_MS = 4000;

export interface BreathingOrbProps {
  size?: number;
  pattern: BreathPattern;
  running: boolean;
  paused: boolean;
  complete?: boolean;
}

const PHASE_LABEL: Record<string, string> = {
  inhale: 'Breathe in',
  hold: 'Hold',
  exhale: 'Breathe out',
};

export function BreathingOrb({ size = 240, pattern, running, paused, complete }: BreathingOrbProps) {
  const { immersive, reduceMotion } = useTheme();
  const active = running && !paused && !complete;
  const { progress, phase, secondsLeft } = useBreathCycle(pattern, active);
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

/** AI coach voice orb — calm state machine with Android / reduced-motion fallbacks. */
export function CoachVoiceOrb({ size = 132, state }: CoachVoiceOrbProps) {
  const { colors, motion, reduceMotion } = useTheme();
  const scale = useSharedValue(1);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.45);
  const pulseOpacity = useSharedValue(0.55);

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
      ringOpacity.value = state === 'idle' ? 0.35 : 0.55;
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
      pulseOpacity.value = 0.5;
      return;
    }
    ringScale.value = withSpring(state === 'speaking' ? 1.08 : 1.02, motion.spring.gentle);
    ringOpacity.value = withTiming(state === 'thinking' ? 0.25 : 0.5, {
      duration: motion.duration.fast,
    });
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
  }, [calm, pulseOpacity, ringOpacity, ringScale, state]);

  const coreStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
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
        />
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
      </Animated.View>
    </View>
  );
}