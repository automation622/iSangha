import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, PressableScale, PrimaryButton, ProgressBar, Text, haptic } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { CinematicHero } from '../components/product/Cinematic';
import { StaggeredFadeIn } from '../components/motion/StaggeredFadeIn';
import { cinematic } from '../lib/cinematic';
import { audioPlayer } from '../lib/audioPlayer';
import { track } from '../lib/telemetry';
import { useTheme } from '../lib/theme';
import { feedback } from '../lib/feedback';

function fmt(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Cinematic session player: progress ring substitute bar, skip, ambient toggle. */
export default function Player() {
  const params = useLocalSearchParams<{ title?: string; minutes?: string; kind?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const title = params.title ?? 'Morning sitting';
  const total = Math.max(60, (Number(params.minutes) || 10) * 60);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ambient, setAmbient] = useState(true);
  const done = elapsed >= total;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!playing || done) return;
    timer.current = setInterval(() => setElapsed((e) => Math.min(total, e + 1)), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, done, total]);

  useEffect(() => {
    if (done) {
      setPlaying(false);
      feedback('success');
    }
  }, [done]);

  const skip = (delta: number) => {
    haptic('selection');
    setElapsed((e) => Math.min(total, Math.max(0, e + delta)));
  };

  return (
    <Screen title="Player" subtitle={params.kind ?? 'meditation'} header="large" background="immersive">
      <CinematicHero
        image={params.kind === 'sleep' ? cinematic.sleepMoon : params.kind === 'breathing' ? cinematic.breathwork : cinematic.community}
        eyebrow={done ? 'Rest now' : playing ? 'Timer running' : 'Ready when you are'}
        title={title}
        subtitle={done ? 'Well sat. Carry this quiet with you.' : 'Session timer preview · guided audio not included yet'}
        height={320}
      />

      <StaggeredFadeIn index={1}>
        <GlassCard>
          <View style={{ gap: 16 }}>
            <ProgressBar value={total ? elapsed / total : 0} height={8} label="Session progress" />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="footnote" tone="secondary">{fmt(elapsed)}</Text>
              <Text variant="footnote" tone="secondary">-{fmt(total - elapsed)}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 32 }}>
              <PressableScale onPress={() => skip(-15)} scaleTo={0.92} haptic="selection" accessibilityRole="button" accessibilityLabel="Back 15 seconds" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="play-back" size={30} color={colors.text as string} />
              </PressableScale>
              <PressableScale
                onPress={() => {
                  if (done) setElapsed(0);
                  const next = !playing;
                  feedback(next ? 'toggleOn' : 'toggleOff');
                  setPlaying(next);
                  if (next) { void audioPlayer.play(); track({ name: 'practice_start', kind: params.kind ?? 'meditation', minutes: Math.round(total / 60) }); }
                  else void audioPlayer.pause();
                }}
                scaleTo={0.94}
                haptic="light"
                accessibilityRole="button"
                accessibilityLabel={playing ? 'Pause' : 'Play'}
              >
                <View style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: '#C9A227', borderWidth: 1, borderColor: 'rgba(242,212,146,0.65)', alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={playing ? 'pause' : 'play'} size={34} color="#0A0F1E" />
                </View>
              </PressableScale>
              <PressableScale onPress={() => skip(15)} scaleTo={0.92} haptic="selection" accessibilityRole="button" accessibilityLabel="Forward 15 seconds" style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="play-forward" size={30} color={colors.text as string} />
              </PressableScale>
            </View>
            <PressableScale onPress={() => { const next = !ambient; setAmbient(next); void audioPlayer.setAmbient(next ? 'lake' : null); }} scaleTo={0.98} haptic="selection" accessibilityRole="switch" accessibilityState={{ checked: ambient }} accessibilityLabel="Background sound">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
                <Ionicons name={ambient ? 'volume-high-outline' : 'volume-mute-outline'} size={20} color={colors.accent as string} />
                <Text variant="callout">Lake sounds {ambient ? 'on (web tone; silent on native)' : 'off'}</Text>
              </View>
            </PressableScale>
          </View>
        </GlassCard>
      </StaggeredFadeIn>

      {done ? (
        <StaggeredFadeIn index={2}>
          <PrimaryButton title="Reflect on how that felt" onPress={() => router.push('/karma/feedback')} />
        </StaggeredFadeIn>
      ) : null}
    </Screen>
  );
}
