import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  GhostButton,
  GlassCard,
  PressableScale,
  SecondaryButton,
  Text,
} from '@isangha/ui';
import type { MoodValue } from '@isangha/shared';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/brand/LogoMark';
import { SosSheet } from '../../components/SosSheet';
import { EmptyState } from '../../components/ui/EmptyState';
import { DemoMenuSheet } from '../../components/shell/DemoMenuSheet';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { AnimatedChatComposer } from '../../components/chat/AnimatedChatComposer';
import { ChatMessageBubble } from '../../components/chat/ChatMessageBubble';
import { TypingIndicator } from '../../components/chat/TypingIndicator';
import { CoachVoiceOrb, type CoachVoiceOrbState } from '../../components/motion/BreathingOrb';

const MOOD_OPTIONS: { value: MoodValue; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'okay', label: 'Okay' },
  { value: 'good', label: 'Good' },
];

const TYPING_MS = 140 * 3;

export default function CoachTab() {
  const router = useRouter();
  const toast = useToast();
  const { colors, radius } = useTheme();
  const { hydrated, moodCheckIns, coachMessages, logMood, sendCoachMessage } = useApp();

  const [draft, setDraft] = useState('');
  const [sosOpen, setSosOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [coachTyping, setCoachTyping] = useState(false);
  const [voiceState, setVoiceState] = useState<CoachVoiceOrbState>('idle');
  const [speakingPulse, setSpeakingPulse] = useState(false);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayMood = useMemo(() => {
    const todays = moodCheckIns
      .filter((c) => c.createdAt.slice(0, 10) === todayKey)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return todays[0]?.mood ?? null;
  }, [moodCheckIns, todayKey]);

  const sortedMessages = useMemo(
    () => coachMessages.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [coachMessages],
  );

  const visibleMessages = useMemo(() => {
    if (!coachTyping) return sortedMessages;
    const copy = [...sortedMessages];
    for (let i = copy.length - 1; i >= 0; i -= 1) {
      if (copy[i]!.role === 'coach') {
        copy.splice(i, 1);
        break;
      }
    }
    return copy;
  }, [coachTyping, sortedMessages]);

  const latestCoachWithPractitioner = useMemo(() => {
    for (let i = sortedMessages.length - 1; i >= 0; i -= 1) {
      const m = sortedMessages[i]!;
      if (m.role === 'coach' && m.practitionerId) return m;
    }
    return null;
  }, [sortedMessages]);

  useEffect(() => {
    if (coachTyping) {
      setVoiceState('thinking');
      return;
    }
    if (speakingPulse) {
      setVoiceState('speaking');
      return;
    }
    if (draft.trim().length > 0) {
      setVoiceState('listening');
      return;
    }
    setVoiceState('idle');
  }, [coachTyping, draft, speakingPulse]);

  const onMood = (mood: MoodValue) => {
    logMood(mood);
    toast.show({
      title: mood === 'low' ? 'Logged — take it gently' : mood === 'good' ? "Glad you're here" : 'Check-in saved',
      tone: 'success',
      duration: 1600,
    });
  };

  const send = () => {
    const result = sendCoachMessage(draft);
    setDraft('');
    setCoachTyping(true);
    setSpeakingPulse(false);
    setTimeout(() => {
      setCoachTyping(false);
      setSpeakingPulse(true);
      setTimeout(() => setSpeakingPulse(false), 900);
    }, TYPING_MS);
    if (result.crisis) setSosOpen(true);
  };

  return (
    <>
      <Screen
        title="Coach"
        subtitle="A quiet companion for your day"
        showTabs
        keyboardAware
        headerLeft={
          <LogoMark variant="glass" size={32} onLongPress={() => setDemoOpen(true)} />
        }
        footer={
          <AnimatedChatComposer value={draft} onChangeText={setDraft} onSend={send} />
        }
      >
        <View style={{ alignItems: 'center', paddingVertical: 8 }} accessibilityLabel="Coach voice">
          <CoachVoiceOrb size={120} state={voiceState} />
        </View>

        <GlassCard>
          <Text variant="headline">How are you today?</Text>
          <Text variant="footnote" tone="secondary" style={{ marginTop: 4, marginBottom: 14 }}>
            One tap is enough. You can check in again anytime.
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {MOOD_OPTIONS.map((opt) => {
              const selected = todayMood === opt.value;
              return (
                <PressableScale
                  key={opt.value}
                  onPress={() => onMood(opt.value)}
                  haptic="selection"
                  scaleTo={0.96}
                  accessibilityRole="button"
                  accessibilityLabel={`Mood ${opt.label}`}
                  accessibilityState={{ selected }}
                  style={{ flex: 1 }}
                >
                  <View
                    style={{
                      minHeight: 72,
                      borderRadius: radius.lg,
                      borderWidth: selected ? 1.5 : 1,
                      borderColor: selected ? (colors.accent as string) : (colors.separator as string),
                      backgroundColor: selected
                        ? (colors.accentSoft as string)
                        : (colors.glassFillStrong as string),
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingVertical: 16,
                      paddingHorizontal: 8,
                    }}
                  >
                    <Text
                      variant="title3"
                      style={{ color: selected ? (colors.textAccent as string) : (colors.text as string) }}
                    >
                      {opt.label}
                    </Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>
        </GlassCard>

        <View style={{ marginTop: 8, marginBottom: 4 }}>
          <GhostButton
            title="What Coach remembers"
            size="sm"
            onPress={() => router.push('/coach/memory')}
            accessibilityLabel="What Coach remembers"
          />
        </View>

        {!hydrated ? (
          <View style={{ minHeight: 120 }} accessibilityLabel="Loading coach" />
        ) : visibleMessages.length === 0 && !coachTyping ? (
          <EmptyState
            illustration="coach"
            title="Start when you're ready"
            body="Check in with a mood or send a short note. Coach replies gently — and opens crisis help if you need it."
            compact
          />
        ) : (
          <ScrollView
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ gap: 10, paddingVertical: 8 }}
          >
            {visibleMessages.map((m) => (
              <ChatMessageBubble key={m.id} mine={m.role === 'user'}>
                {m.body}
              </ChatMessageBubble>
            ))}
            {coachTyping ? <TypingIndicator /> : null}
          </ScrollView>
        )}

        {latestCoachWithPractitioner?.practitionerId === 'pr-priya' ? (
          <SecondaryButton
            title="Meet Priya"
            fullWidth
            onPress={() => router.push('/practitioners/pr-priya')}
          />
        ) : null}
      </Screen>

      <SosSheet visible={sosOpen} onClose={() => setSosOpen(false)} />
      <DemoMenuSheet visible={demoOpen} onClose={() => setDemoOpen(false)} />
    </>
  );
}