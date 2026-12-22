import { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Chip, GlassCard, PrimaryButton, Text } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { LogoMark } from '../components/brand/LogoMark';
import { StaggeredFadeIn } from '../components/motion/StaggeredFadeIn';
import { cinematic, NAVY_SCRIM } from '../lib/cinematic';
import { useTheme } from '../lib/theme';
import { feedback } from '../lib/feedback';

const PATTERNS = [
  { id: '446', label: '4 · 4 · 6 calm', inhale: 4, hold: 4, exhale: 6 },
  { id: '44', label: '4 · 4 balance', inhale: 4, hold: 0, exhale: 4 },
  { id: '478', label: '4 · 7 · 8 sleep', inhale: 4, hold: 7, exhale: 8 },
] as const;

type Phase = 'ready' | 'inhale' | 'hold' | 'exhale' | 'done';

/** Breathing guide: expanding lotus orb on canonical gentle spring. */
export default function Breathing() {
  const router = useRouter();
  const { motion, reduceMotion, radius } = useTheme();
  const [pattern, setPattern] = useState<(typeof PATTERNS)[number]>(PATTERNS[0]);
  const [phase, setPhase] = useState<Phase>('ready');
  const [round, setRound] = useState(0);
  const scale = useSharedValue(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  const run = () => {
    clear();
    setRound(0);
    let at = 0;
    const rounds = 4;
    for (let r = 0; r < rounds; r += 1) {
      const steps: { phase: Phase; seconds: number; to: number }[] = [
        { phase: 'inhale', seconds: pattern.inhale, to: 1.28 },
        ...(pattern.hold > 0 ? [{ phase: 'hold' as Phase, seconds: pattern.hold, to: 1.28 }] : []),
        { phase: 'exhale', seconds: pattern.exhale, to: 1 },
      ];
      for (const step of steps) {
        const delay = at * 1000;
        timers.current.push(
          setTimeout(() => {
            setPhase(step.phase);
            setRound(r + 1);
            if (step.phase === 'inhale') feedback('breathIn');
            else if (step.phase === 'exhale') feedback('breathOut');
            scale.value = reduceMotion ? 1 : withSpring(step.to, motion.spring.gentle);
          }, delay),
        );
        at += step.seconds;
      }
    }
    timers.current.push(
      setTimeout(() => {
        setPhase('done');
        feedback('celebrate');
        scale.value = withSpring(1, motion.spring.gentle);
      }, at * 1000),
    );
  };

  const label =
    phase === 'ready' ? 'Ready when you are' : phase === 'done' ? 'That is enough. Notice the quiet.' : phase;

  return (
    <Screen title="Breathing" subtitle="Four rounds, no rush — stop anytime" header="large" background="immersive">
      <StaggeredFadeIn index={0}>
        <View style={{ height: 376, borderRadius: radius.xxl, overflow: 'hidden', backgroundColor: '#0A0F1E' }}>
          <Image source={cinematic.breathwork} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }} contentFit="cover" cachePolicy="memory-disk" />
          <LinearGradient colors={[...NAVY_SCRIM]} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }}>
            <Animated.View style={orbStyle}>
              <LogoMark variant="splash" size={150} />
            </Animated.View>
            <Text variant="title1" align="center" style={{ color: '#FFFFFF', textTransform: 'capitalize' }}>{label}</Text>
            <Text variant="callout" align="center" style={{ color: 'rgba(255,255,255,0.82)' }}>
              {phase === 'ready' || phase === 'done' ? pattern.label : `Round ${round} of 4 · ${pattern.label}`}
            </Text>
          </View>
        </View>
      </StaggeredFadeIn>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingRight: 8 }}>
        {PATTERNS.map((p) => (
          <Chip
            key={p.id}
            label={p.label}
            selected={pattern.id === p.id}
            onPress={() => {
              clear();
              setPattern(p);
              setPhase('ready');
              scale.value = 1;
            }}
          />
        ))}
      </ScrollView>

      <StaggeredFadeIn index={1}>
        <GlassCard>
          <Text variant="callout" tone="secondary">
            A longer exhale than inhale can feel settling. If you feel dizzy, breathe normally and rest — that is practice too.
          </Text>
        </GlassCard>
      </StaggeredFadeIn>

      {phase === 'done' ? (
        <PrimaryButton title="Reflect on how that felt" onPress={() => router.push('/karma/feedback')} />
      ) : (
        <PrimaryButton title={phase === 'ready' ? 'Begin breathing' : 'Breathe again'} onPress={run} />
      )}
    </Screen>
  );
}
