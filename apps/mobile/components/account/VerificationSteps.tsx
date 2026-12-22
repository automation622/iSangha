import { useEffect } from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Text } from '@isangha/ui';
import { easeStandard } from '../../lib/motion';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';
import type { IconName } from '@isangha/ui';

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Step = { label: string; icon: IconName; done?: boolean; active?: boolean };

const CHECK_PATH = 'M6 12l3.5 3.5L18 8';
const CHECK_LEN = 16;

function AnimatedCheckmark({ color, play }: { color: string; play: boolean }) {
  const { reduceMotion } = useTheme();
  const progress = useSharedValue(play && !reduceMotion ? 0 : 1);

  useEffect(() => {
    if (!play) {
      progress.value = 0;
      return;
    }
    progress.value = reduceMotion
      ? 1
      : withTiming(1, { duration: 240, easing: easeStandard });
  }, [play, progress, reduceMotion]);

  const props = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LEN * (1 - progress.value),
  }));

  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <AnimatedPath
        d={CHECK_PATH}
        stroke={color}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        strokeDasharray={`${CHECK_LEN} ${CHECK_LEN}`}
        animatedProps={props}
      />
    </Svg>
  );
}

function ActivePulse({ color }: { color: string }) {
  const { reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    if (reduceMotion || !animActive) {
      cancelAnimation(scale);
      cancelAnimation(opacity);
      scale.value = 1;
      opacity.value = 0.35;
      return;
    }
    scale.value = withRepeat(
      withSequence(withTiming(1.18, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1,
      false,
    );
    opacity.value = withRepeat(
      withSequence(withTiming(0.65, { duration: 800 }), withTiming(0.35, { duration: 800 })),
      -1,
      false,
    );
    return () => {
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
  }, [animActive, opacity, reduceMotion, scale]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: color,
        },
        haloStyle,
      ]}
    />
  );
}

function DoneHalo({ visible, color }: { visible: boolean; color: string }) {
  const { reduceMotion } = useTheme();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.85);

  useEffect(() => {
    if (!visible) {
      opacity.value = 0;
      return;
    }
    if (reduceMotion) {
      opacity.value = 0.25;
      scale.value = 1;
      return;
    }
    opacity.value = withSequence(
      withTiming(0.42, { duration: 420 }),
      withTiming(0, { duration: 260 }),
    );
    scale.value = withTiming(1.12, { duration: 420, easing: easeStandard });
  }, [opacity, reduceMotion, scale, visible]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  if (!visible && reduceMotion) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

function Connector({ filled }: { filled: boolean }) {
  const { colors, reduceMotion, motion } = useTheme();
  const scaleY = useSharedValue(filled ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      scaleY.value = filled ? 1 : 0;
      return;
    }
    scaleY.value = withSpring(filled ? 1 : 0, motion.spring.sheet);
  }, [filled, motion.spring.sheet, reduceMotion, scaleY]);

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: scaleY.value }],
  }));

  return (
    <View
      style={{
        width: 2,
        marginLeft: 19,
        height: 20,
        borderRadius: 1,
        backgroundColor: colors.controlTrack as string,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={[
          {
            width: 2,
            height: 20,
            borderRadius: 1,
            backgroundColor: colors.success as string,
            transformOrigin: 'top',
          },
          fillStyle,
        ]}
      />
    </View>
  );
}

export function VerificationSteps({ status }: { status: 'not_started' | 'pending' | 'verified' }) {
  const { colors, radius } = useTheme();
  const steps: Step[] = [
    { label: 'Add a photo of your ID', icon: 'id-card-outline', done: status !== 'not_started' },
    { label: 'Take a quick selfie', icon: 'camera-outline', done: status !== 'not_started' },
    {
      label: "We confirm it's you",
      icon: 'shield-checkmark-outline',
      done: status === 'verified',
      active: status === 'pending',
    },
  ];

  return (
    <View style={{ gap: 0 }}>
      {steps.map((step, i) => (
        <View key={step.label}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}>
              <DoneHalo visible={!!(step.done && status === 'verified' && i === 2)} color={colors.successSoft as string} />
              {step.active ? <ActivePulse color={colors.accentSoft as string} /> : null}
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: radius.md,
                  backgroundColor: step.done
                    ? (colors.successSoft as string)
                    : step.active
                      ? (colors.accentSoft as string)
                      : (colors.glassFillStrong as string),
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1,
                }}
              >
                {step.done ? (
                  <AnimatedCheckmark color={colors.success as string} play={!!step.done} />
                ) : step.active ? (
                  <View
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: colors.accent as string,
                      zIndex: 1,
                    }}
                  />
                ) : (
                  <Ionicons name={step.icon} size={20} color={colors.textSecondary as string} />
                )}
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">
                {i + 1}. {step.label}
              </Text>
            </View>
          </View>
          {i < steps.length - 1 ? <Connector filled={!!step.done} /> : null}
        </View>
      ))}
    </View>
  );
}