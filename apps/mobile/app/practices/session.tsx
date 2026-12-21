import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { BottomSheet, GhostButton, IconButton, PrimaryButton, SecondaryButton, Text } from '@isangha/ui';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen } from '../../components/Screen';
import { SosButton } from '../../components/SosButton';
import { ErrorState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { BreathingOrb } from '../../components/motion/BreathingOrb';
import { CountdownRing } from '../../components/motion/ProgressRing';
import { useBreathCycle } from '@isangha/ui';
import { SessionDock } from '../../components/practice/SessionDock';
import { breathingLabel, practiceMetaFor } from '../../components/practice/practiceMeta';
import { KARMA_POINT_VALUES } from '@isangha/shared';

type SessionPhase = 'ready' | 'running' | 'paused' | 'complete';

export default function PracticeSession() {
  const { dayId, programId } = useLocalSearchParams<{ dayId: string; programId: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { practices, completePracticeDay, practiceStreak } = useApp();
  const { immersive, layout } = useTheme();
  const program = practices.find((p) => p.id === programId);
  const day = program?.days.find((d) => d.id === dayId);
  const breathingPattern = program
    ? practiceMetaFor(program.slug).breathing
    : { inhale: 4, hold: 0, exhale: 4 };
  const completedRef = useRef(false);

  const [phase, setPhase] = useState<SessionPhase>('ready');
  const [remaining, setRemaining] = useState(day?.durationMinutes ? day.durationMinutes * 60 : 600);
  const [total, setTotal] = useState(remaining);
  const [endEarlyOpen, setEndEarlyOpen] = useState(false);
  const breathRunning = phase === 'running';
  const { phase: breathPhase } = useBreathCycle(breathingPattern, breathRunning);
  const prevBreathPhase = useRef(breathPhase);
  const breathHapticReady = useRef(false);

  useEffect(() => {
    if (!breathRunning) {
      breathHapticReady.current = false;
      return;
    }
    if (!breathHapticReady.current) {
      breathHapticReady.current = true;
      prevBreathPhase.current = breathPhase;
      return;
    }
    if (prevBreathPhase.current !== breathPhase) {
      void Haptics.selectionAsync();
    }
    prevBreathPhase.current = breathPhase;
  }, [breathPhase, breathRunning]);

  useEffect(() => {
    if (!day) return;
    const secs = day.durationMinutes * 60;
    setRemaining(secs);
    setTotal(secs);
  }, [day]);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setPhase('complete');
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'complete' || completedRef.current || !dayId || !programId) return;
    completedRef.current = true;
    completePracticeDay(String(dayId), String(programId));
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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
            <BreathingOrb size={240} pattern={pattern} running={false} paused={false} />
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
            />
            <Text variant="callout" tone="immersiveSecondary" align="center" style={{ maxWidth: 300 }}>
              {phase === 'running' || phase === 'paused'
                ? `${breathingLabel(pattern)} · ${breathPhase}`
                : day.guidanceText}
            </Text>
            {phase !== 'complete' ? (
              <CountdownRing
                remainingSeconds={remaining}
                totalSeconds={total}
                onDark
                size={168}
                label="Session time remaining"
              />
            ) : null}
            {phase === 'complete' ? (
              <View style={{ alignItems: 'center', gap: 8, marginTop: 8 }}>
                <Text variant="title1" tone="immersive">
                  Day {day.dayIndex} complete
                </Text>
                <Text variant="callout" tone="immersiveSecondary">
                  +{KARMA_POINT_VALUES.practice_day} karma · {practiceStreak}-day streak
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
              <GhostButton title="Share a reflection" onPress={() => router.push('/feeds/create')} />
            </View>
          ) : (
            <SessionDock
              paused={phase === 'paused'}
              onAddMinute={() => {
                setRemaining((r) => r + 60);
                setTotal((t) => t + 60);
              }}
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
          You can still mark today as done.
        </Text>
        <View style={{ gap: 12 }}>
          <PrimaryButton
            title="Mark day complete"
            onPress={() => {
              setEndEarlyOpen(false);
              setPhase('complete');
            }}
          />
          <SecondaryButton title="Keep going" onPress={() => setEndEarlyOpen(false)} />
          <GhostButton
            title="Leave without saving"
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