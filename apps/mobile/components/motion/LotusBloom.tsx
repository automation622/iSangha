import { useEffect } from 'react';
import Animated, {
  cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { useTheme } from '../../lib/theme';
import { playHaptic } from '../../lib/haptics';
import { playSound } from '../../lib/soundDesign';

const PETALS = [
  { cx: 50, cy: 30, rx: 11, ry: 24, fill: '#305DC7', rotate: 0, delay: 0 },
  { cx: 30, cy: 42, rx: 10, ry: 22, fill: '#3D6BE0', rotate: -38, delay: 70 },
  { cx: 70, cy: 42, rx: 10, ry: 22, fill: '#126B43', rotate: 38, delay: 70 },
  { cx: 16, cy: 58, rx: 9, ry: 19, fill: '#7C9BF0', rotate: -68, delay: 140 },
  { cx: 84, cy: 58, rx: 9, ry: 19, fill: '#2E9E6B', rotate: 68, delay: 140 },
];

/**
 * Lotus bloom micro-moment: petals spring open staggered from a gold
 * heart, with matching haptic + chime choreography. Replays whenever
 * `playKey` changes. Reduce Motion = calm static lotus, no sound burst.
 */
/** `feedback=false` for ambient use (splash fallback): bloom silently,
 *  no haptic/chime the user did not ask for. */
export function LotusBloom({ size = 120, playKey = 0, celebrate = false, feedback = true }: { size?: number; playKey?: number; celebrate?: boolean; feedback?: boolean }) {
  const { motion, reduceMotion } = useTheme();
  const bloom = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) { bloom.value = 1; return; }
    bloom.value = 0;
    bloom.value = withSpring(1, motion.spring.celebrate);
    if (feedback) {
      playHaptic(celebrate ? 'celebrate' : 'bloom');
      playSound(celebrate ? 'celebrate' : 'bloom');
    }
    return () => cancelAnimation(bloom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playKey, reduceMotion]);

  const heartStyle = useAnimatedStyle(() => ({
    opacity: bloom.value,
    transform: [{ scale: 0.4 + bloom.value * 0.6 }],
  }));

  return (
    <Animated.View
      accessibilityRole="image"
      accessibilityLabel="Lotus blooming"
      style={{ width: size, height: size * 0.82, alignItems: 'center', justifyContent: 'center' }}
    >
      {PETALS.map((p, i) => (
        <Petal key={i} {...p} size={size} bloom={bloom} reduceMotion={reduceMotion} spring={motion.spring.bouncy} />
      ))}
      <Animated.View style={[{ position: 'absolute', bottom: size * 0.16 }, heartStyle]}>
        <Svg width={size * 0.22} height={size * 0.22} viewBox="0 0 22 22">
          <Circle cx="11" cy="11" r="8" fill="#E8B84B" opacity="0.95" />
          <Circle cx="11" cy="11" r="4" fill="#FFF3D6" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

function Petal({ cx, cy, rx, ry, fill, rotate, delay, size, bloom, reduceMotion, spring }: any) {
  const local = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) { local.value = 1; return; }
    local.value = 0;
    local.value = withDelay(delay, withSpring(1, spring));
    return () => cancelAnimation(local);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);
  const style = useAnimatedStyle(() => ({
    opacity: local.value,
    transform: [
      { rotate: `${rotate * local.value}deg` },
      { scale: 0.35 + local.value * 0.65 },
      { translateY: (1 - local.value) * 14 },
    ],
  }));
  void bloom;
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, style]}>
      <Svg width={size} height={size * 0.82} viewBox="0 0 100 82">
        <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} opacity="0.92" />
      </Svg>
    </Animated.View>
  );
}
