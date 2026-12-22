import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import Animated, {
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { GlassCard, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { entrance, layoutTransition, springFloat, springPop, staggerDelay } from '../../lib/motion';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type CheckIn = { mood: string; createdAt: string };
type Flower = { x: number; h: number; color: string; grown: boolean; key: number };
type Shared = ReturnType<typeof useSharedValue<number>>;

const MOOD_COLOR: Record<string, string> = {
  good: '#F2C14E', okay: '#7FB2F0', low: '#8E5EA2',
  Grateful: '#F2C14E', Calm: '#3FA7A0', Hopeful: '#7FB2F0', Tender: '#E88CA0',
  Anxious: '#F2A65A', Heavy: '#8E5EA2', Joyful: '#FFD166',
};

/** One petal follows the stem tip, then pops from the flower heart. */
function Petal({ flower, degree, grow, bloom }: { flower: Flower; degree: number; grow: Shared; bloom: Shared }) {
  const top = 122 - flower.h;
  const rad = (degree * Math.PI) / 180;
  const props = useAnimatedProps(() => {
    const tipY = top + (1 - grow.value) * 6;
    return {
      cx: flower.x + Math.cos(rad) * 8 * bloom.value,
      cy: tipY + Math.sin(rad) * 8 * bloom.value,
      r: 3.5 * Math.max(bloom.value, 0.001),
      opacity: bloom.value,
    };
  });
  return <AnimatedCircle fill={flower.color} animatedProps={props} />;
}

/** One flower growing: stem draws up on the float spring, then petals pop. */
function GrowingFlower({
  flower,
  index,
  reduceMotion,
  replayKey,
}: {
  flower: Flower;
  index: number;
  reduceMotion: boolean;
  replayKey: number;
}) {
  const grow = useSharedValue(reduceMotion ? 1 : 0);
  const bloom = useSharedValue(reduceMotion ? 1 : 0);
  const { x, h, color, grown } = flower;
  const top = 122 - h;
  const previousReplayKey = useRef<number | null>(null);

  useEffect(() => {
    if (reduceMotion) { grow.value = 1; bloom.value = 1; return; }
    // First mount cascades gently; a later replayKey change means a new
    // reflection/practice landed, so only that newest bloom replays.
    const firstMount = previousReplayKey.current === null;
    const becameNewest = !firstMount && replayKey !== 0 && replayKey !== previousReplayKey.current;
    previousReplayKey.current = replayKey;
    if (!firstMount && !becameNewest) return;
    const delay = firstMount ? staggerDelay(index, false) * 2 : 0;
    grow.value = 0;
    bloom.value = 0;
    grow.value = withDelay(delay, withSpring(1, springFloat));
    bloom.value = withDelay(delay + 320, withSpring(1, springPop));
    return () => {
      cancelAnimation(grow);
      cancelAnimation(bloom);
    };
  }, [bloom, grow, index, reduceMotion, grown, replayKey]);

  const stemProps = useAnimatedProps(() => ({
    strokeDashoffset: (1 - grow.value) * (h + 12),
    opacity: grown ? 0.35 + grow.value * 0.65 : 0.35,
  }));
  const headProps = useAnimatedProps(() => ({
    r: (grown ? 9 : 4) * Math.max(bloom.value, 0.001),
    cy: top + (1 - grow.value) * 6,
    opacity: bloom.value,
  }));
  const heartProps = useAnimatedProps(() => ({
    r: 3.5 * Math.max(bloom.value, 0.001),
    cy: top + (1 - grow.value) * 6,
    opacity: bloom.value,
  }));

  return (
    <>
      <AnimatedPath
        d={`M${x} 122 C ${x - 6} ${122 - h / 2}, ${x + 6} ${122 - h / 2}, ${x} ${top}`}
        stroke="#126B43"
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={h + 12}
        animatedProps={stemProps}
      />
      {grown
        ? [0, 72, 144, 216, 288].map((deg) => (
            <Petal key={deg} flower={flower} degree={deg} grow={grow} bloom={bloom} />
          ))
        : null}
      <AnimatedCircle cx={x} fill={grown ? color : '#126B43'} animatedProps={headProps} />
      {grown ? <AnimatedCircle cx={x} fill="#FFF7E0" animatedProps={heartProps} /> : null}
    </>
  );
}

/**
 * Mood garden: every check-in and practice day grows a flower, animated —
 * stems draw up staggered, petals pop open. No scores, no guilt.
 */
export function MoodGarden({ checkIns, streak, sessions }: { checkIns: CheckIn[]; streak: number; sessions: number }) {
  const { reduceMotion } = useTheme();
  const blooms = Math.min(14, Math.max(checkIns.length, Math.min(sessions, 10)));
  const flowers: Flower[] = Array.from({ length: Math.max(blooms, 3) }, (_, i) => {
    const mood = checkIns[i % Math.max(checkIns.length, 1)]?.mood ?? 'Calm';
    return {
      x: 24 + i * 24,
      h: 34 + ((i * 37) % 44) + Math.min(streak * 2, 16),
      color: MOOD_COLOR[mood] ?? '#7FB2F0',
      grown: i < blooms,
      key: i,
    };
  });
  return (
    <Animated.View entering={entrance(0, reduceMotion)} layout={layoutTransition(reduceMotion)}>
      <GlassCard>
        <View style={{ gap: 4 }}>
          <Text variant="overline" tone="accent">Your mood garden</Text>
          <Text variant="title3">{blooms > 0 ? `${blooms} blooms and growing` : 'Seeds are planted'}</Text>
          <Text variant="footnote" tone="secondary">
            {sessions} sits · every check-in grows a flower. Rest days are soil, not gaps.
          </Text>
        </View>
        <Svg width="100%" height={130} viewBox="0 0 360 130" accessibilityLabel={`Mood garden with ${blooms} blooms`}>
          <Ellipse cx={180} cy={122} rx={176} ry={14} fill="rgba(18,107,67,0.28)" />
          <Circle cx={322} cy={26} r={16} fill="#F2D492" opacity={0.9} />
          {flowers.map((f, i) => (
            <GrowingFlower
              key={f.key}
              flower={f}
              index={i}
              reduceMotion={reduceMotion}
              replayKey={f.grown && i === blooms - 1 ? blooms + sessions : 0}
            />
          ))}
        </Svg>
      </GlassCard>
    </Animated.View>
  );
}
