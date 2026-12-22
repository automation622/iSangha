import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { BottomSheet, GhostButton, IconButton, PrimaryButton, SecondaryButton, Text } from '@isangha/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../../components/Screen';
import { SosButton } from '../../components/SosButton';
import { ErrorState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';
import { BreathingOrb } from '../../components/motion/BreathingOrb';
import { CountdownRing } from '../../components/motion/ProgressRing';
import type { BreathPhase } from '@isangha/ui';
import { useSessionClock } from '../../components/motion/useSessionClock';
import { SessionDock } from '../../components/practice/SessionDock';
import { breathingLabel, practiceMetaFor } from '../../components/practice/practiceMeta';

type SessionPhase = 'ready' | 'running' | 'paused' | 'complete';

export default function PracticeSession() {
  const { dayId, programId } = useLocalSearchParams<{ dayId: string; programId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { practices, completePracticeDay } = useApp();
  const { immersive, layout, reduceMotion } = useTheme();
  const program = practices.find((p) => p.id === programId);
  const day = program?.days.find((d) => d.id === dayId);
  const breathingPattern = program
    ? practiceMetaFor(program.slug).breathing
    : { inhale: 4, hold: 0, exhale: 4 };
  const completedRef = useRef(false);

  const [phase, setPhase] = useState<SessionPhase>('ready');
  const [endEarlyOpen, setEndEarlyOpen] = useState(false);
  const [breathPhase, setBreathPhase] = useState<BreathPhase>('inhale');
  const [breathSecondsLeft, setBreathSecondsLeft] = useState(breathingPattern.inhale);
  const initialSeconds = day?.durationMinutes ? day.durationMinutes * 60 : 600;

  // One UI-thread frame clock drives ring, breath, and numeral together.
  const clock = useSessionClock({
    totalSeconds: initialSeconds,
    pattern: breathingPattern,
    running: phase === 'running',
    reduceMotion,
    onBreathPhase: (nextPhase, secondsLeftInPhase) => {
      setBreathPhase(nextPhase);
      setBreathSecondsLeft(secondsLeftInPhase);
      if (nextPhase === 'inhale') feedback('breathIn');
      else if (nextPhase === 'exhale') feedback('breathOut');
    },
    onBreathSecond: (secs) => setBreathSecondsLeft(secs),
    onComplete: () => setPhase('complete'),
  });
  const clockReset = clock.reset;
  const dayIdKey = day?.id;
  const daySeconds = day?.durationMinutes ? day.durationMinutes * 60 : null;

  useEffect(() => {
    if (daySeconds != null) clockReset(daySeconds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayIdKey, daySeconds]);

  useEffect(() => {
    if (phase !== 'complete' || completedRef.current || !dayId || !programId) return;
    completedRef.current = true;
    completePracticeDay(String(dayId), String(programId));
    feedback('celebrate');
  }, [completePracticeDay, dayId, phase, programId]);

  const finishNow = useCallback(() => setPhase('complete'), []);

  if (!program || !day) {
    return (
      <Screen header="none" background="immersive" scroll={false}>
        <StatusBar style="light" />
        <View style={{ flex: 1, justifyContent: 'center', padding: layout.gutter }}>
          <ErrorState
            tone="immersive"
            title="We couldn't find this session"
            body="Check the link or pick another day from your practice."
            actionLabel="Back to practices"
            onAction={() => router.replace('/practices')}
          />
        </View>
      </Screen>
    );
  }

  const meta = practiceMetaFor(program.slug);
  const pattern = meta.breathing;
  const programLabel = program.title.toUpperCase();

  return (
    <Screen header="none" background="immersive" scroll={false} showSos={false}>
      <StatusBar style="light" />
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: layout.gutter,
          justifyContent: 'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconButton
            icon="close"
            variant="immersive"
            size={40}
            accessibilityLabel="End session"
            onPress={() => {
              if (phase === 'running' || phase === 'paused') setEndEarlyOpen(true);
              else router.back();
            }}
          />
          <Text variant="overline" tone="immersiveSecondary" style={{ flex: 1, textAlign: 'center' }}>
            {`DAY ${day.dayIndex} · ${programLabel}`}
          </Text>
          <SosButton variant="immersive" compact />
        </View>

        {phase === 'ready' ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, maxWidth: 320 }}>
            <BreathingOrb size={240} pattern={pattern} running={false} paused={false} externalProgress={clock.breathProgress} externalPhase={breathPhase} externalSecondsLeft={breathSecondsLeft} />
            <Text variant="title2" tone="immersive" align="center">
              Find a comfortable seat
            </Text>
            <Text variant="callout" tone="immersiveSecondary" align="center">
              {day.durationMinutes} minutes · {breathingLabel(pattern)} breathing
            </Text>
          </View>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <BreathingOrb
              size={240}
              pattern={pattern}
              running={phase === 'running' || phase === 'paused'}
              paused={phase === 'paused'}
              complete={phase === 'complete'}
              externalProgress={clock.breathProgress}
              externalPhase={breathPhase}
              externalSecondsLeft={breathSecondsLeft}
            />
            <Text variant="callout" tone="immersiveSecondary" align="center" style={{ maxWidth: 300 }}>
              {phase === 'running' || phase === 'paused'
                ? `${breathingLabel(pattern)} · ${breathPhase}`
                : day.guidanceText}
            </Text>
            {phase !== 'complete' ? (
              <CountdownRing
                remainingSeconds={initialSeconds}
                totalSeconds={initialSeconds}
                remainingShared={clock.remaining}
                totalShared={clock.total}
                onDark
                size={168}
                label="Session time remaining"
              />
            ) : null}
            {phase === 'complete' ? (
              <View style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
                <Text variant="title1" tone="immersive">
                  Thank you for sitting today
                </Text>
                <Text variant="callout" tone="immersiveSecondary">
                  Day {day.dayIndex}, held gently. Rest is practice too — come back whenever it calls.
                </Text>
              </View>
            ) : null}
          </View>
        )}

        <View style={{ alignItems: 'center', gap: 16 }}>
          {phase === 'ready' ? (
            <PrimaryButton title="Begin" size="lg" onPress={() => setPhase('running')} style={{ minWidth: 200 }} />
          ) : phase === 'complete' ? (
            <View style={{ width: '100%', gap: 12 }}>
              <PrimaryButton title="Done" onPress={() => router.back()} />
              <GhostButton title="Share a reflection, if you like" onPress={() => router.push('/feeds/create')} />
            </View>
          ) : (
            <SessionDock
              paused={phase === 'paused'}
              onAddMinute={() => clock.addSeconds(60)}
              onTogglePause={() => setPhase((p) => (p === 'paused' ? 'running' : 'paused'))}
              onFinish={finishNow}
            />
          )}
        </View>
      </View>

      <BottomSheet
        visible={endEarlyOpen}
        onClose={() => setEndEarlyOpen(false)}
        variant="immersive"
        title="End early?"
      >
        <Text variant="body" tone="immersiveSecondary" style={{ marginBottom: 16 }}>
          Stopping early is fine. This sit still counts as care for yourself, and nothing is lost.
        </Text>
        <View style={{ gap: 12 }}>
          <PrimaryButton
            title="This sit is enough"
            onPress={() => {
              setEndEarlyOpen(false);
              setPhase('complete');
            }}
          />
          <SecondaryButton title="Stay a little longer" onPress={() => setEndEarlyOpen(false)} />
          <GhostButton
            title="Leave for now"
            onPress={() => {
              setEndEarlyOpen(false);
              router.back();
            }}
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}