import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { cinematic, cinematicAt, PIXEL } from '../../lib/cinematic';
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
import { CinematicError, CinematicHero, TAB_HERO_HEIGHT } from '../../components/product/Cinematic';
import { SkeletonCard } from '@isangha/ui';
import { DemoMenuSheet } from '../../components/shell/DemoMenuSheet';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { AnimatedChatComposer } from '../../components/chat/AnimatedChatComposer';
import { ChatMessageBubble } from '../../components/chat/ChatMessageBubble';
import { TypingIndicator } from '../../components/chat/TypingIndicator';
import { type CoachVoiceOrbState } from '../../components/motion/BreathingOrb';
import { RiveCoachOrb } from '../../components/motion/RiveMotion';
import { aiCoach, type DailyPractice, type ReflectionInsight } from '../../lib/aiCoach';
import { PrimaryButton } from '@isangha/ui';
import { RitualCoachCard } from '../../components/wow/WowCards';

const MOOD_OPTIONS: { value: MoodValue; label: string; icon: 'cloud-outline'|'partly-sunny-outline'|'sunny-outline' }[] = [
  { value: 'low', label: 'Low', icon: 'cloud-outline' },
  { value: 'okay', label: 'Okay', icon: 'partly-sunny-outline' },
  { value: 'good', label: 'Good', icon: 'sunny-outline' },
];
const PROMPTS = ['I feel anxious','Help me sleep','2-minute calm','Gratitude practice'];

const TYPING_MS = 140 * 3;

export default function CoachTab() {
  const router = useRouter();
  const toast = useToast();
  const { colors, radius, hero } = useTheme();
  // Short screens (e.g. 360x740): compact hero + ritual card so the
  // Set intention CTA clears the docked composer at initial scroll.
  const { height: windowHeight } = useWindowDimensions();
  const compact = windowHeight < 800;
  const { hydrated, moodCheckIns, coachMessages, logMood, sendCoachMessage, displayName, practiceStreak, completedPracticeDays, completedLessons, karmaBalance } = useApp();

  const [draft, setDraft] = useState('');
  const [sosOpen, setSosOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [coachTyping, setCoachTyping] = useState(false);
  const [voiceState, setVoiceState] = useState<CoachVoiceOrbState>('idle');
  const [speakingPulse, setSpeakingPulse] = useState(false);
  const [daily, setDaily] = useState<DailyPractice | null>(null);
  const [insight, setInsight] = useState<ReflectionInsight | null>(null);
  const [coachCards, setCoachCards] = useState<'loading' | 'ready' | 'error'>('loading');
  const [coachRetry, setCoachRetry] = useState(0);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayMood = useMemo(() => {
    const todays = moodCheckIns
      .filter((c) => c.createdAt.slice(0, 10) === todayKey)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return todays[0]?.mood ?? null;
  }, [moodCheckIns, todayKey]);

  useEffect(() => {
    let live = true;
    const ctx = {
      displayName,
      mood: todayMood,
      practiceStreak,
      completedPracticeDays: completedPracticeDays.size,
      completedLessons: completedLessons.size,
      karmaBalance,
      recentMessages: coachMessages.map((m) => ({ role: m.role, body: m.body })),
    };
    setCoachCards((prev) => (prev === 'ready' ? prev : 'loading'));
    Promise.all([aiCoach.dailyPractice(ctx), aiCoach.reflectionInsight(ctx)])
      .then(([d, i]) => {
        if (!live) return;
        setDaily(d);
        setInsight(i);
        setCoachCards('ready');
      })
      .catch(() => {
        if (live) setCoachCards('error');
      });
    return () => { live = false; };
  }, [coachMessages, coachRetry, completedLessons.size, completedPracticeDays.size, displayName, karmaBalance, practiceStreak, todayMood]);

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

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    },
    [],
  );

  // Speaking lasts as long as the reply would take to say: ~45ms per
  // character of the latest coach message, clamped to a calm range.
  useEffect(() => {
    if (!speakingPulse) return;
    const latestCoach = [...sortedMessages].reverse().find((m) => m.role === 'coach');
    const chars = latestCoach?.body.length ?? 0;
    const speakingMs = Math.min(6000, Math.max(1200, chars * 45));
    const t = setTimeout(() => setSpeakingPulse(false), speakingMs);
    timersRef.current.push(t);
    return () => clearTimeout(t);
  }, [sortedMessages, speakingPulse]);

  const send = () => {
    const result = sendCoachMessage(draft);
    setDraft('');
    setCoachTyping(true);
    setSpeakingPulse(false);
    const t = setTimeout(() => {
      setCoachTyping(false);
      setSpeakingPulse(true);
    }, TYPING_MS);
    timersRef.current.push(t);
    if (result.crisis) setSosOpen(true);
  };

  return (
    <>
      <Screen
        title="Coach"
        hero={
          <CinematicHero
            image={cinematic.soundHealing}
            title="Together in wisdom"
            height={compact ? 140 : TAB_HERO_HEIGHT - 64}
            padding={compact ? 12 : 24}
            align="center"
            aurora="coach"
          >
            <View accessible accessibilityLabel={`Coach voice, ${voiceState}`}>
              <RiveCoachOrb size={compact ? 64 : 88} state={voiceState} />
            </View>
          </CinematicHero>
        }
        showTabs
        keyboardAware
        headerLeft={
          <LogoMark variant="glass" size={32} onLongPress={() => setDemoOpen(true)} />
        }
        footerDocked
        footer={
          <AnimatedChatComposer testIDPrefix="coach" value={draft} onChangeText={setDraft} onSend={send} />
        }
      >
        <RitualCoachCard index={0} compact={compact} onUsePrompt={(prompt) => setDraft(prompt)} />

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
                    <Ionicons name={opt.icon} size={22} color={selected ? (colors.textAccent as string) : (colors.textSecondary as string)} style={{ marginBottom: 6 }} />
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

        {coachCards === 'loading' && !daily ? (
          <View accessible accessibilityLabel="Loading today's practice" accessibilityState={{ busy: true }}>
            <SkeletonCard />
          </View>
        ) : null}

        {coachCards === 'error' ? (
          <CinematicError
            title="That did not load — sorry"
            body="Nothing is lost. Your check-in and messages still work — try once more when you are ready."
            onRetry={() => setCoachRetry((n) => n + 1)}
          />
        ) : null}

        {daily ? (
          <GlassCard padding={0} radius="xl">
            <View style={{ height: 104, backgroundColor: hero.surface }} accessible={false}>
              <Image source={cinematicAt('breathing', 1)} contentFit="cover" cachePolicy="memory-disk" style={{ width:'100%', height:'100%' }} />
              <LinearGradient colors={[...hero.scrim]} locations={[0,0.55,1]} style={{position:'absolute',top:0,left:0,right:0,bottom:0}} />
              <View style={{position:'absolute',left:16,bottom:12,right:16}}>
                <Text variant="overline" style={{ color: hero.eyebrow }}>A practice for today, if you would like · AI coach</Text>
              </View>
            </View>
            <View style={{ padding: 16 }}>
            <Text variant="overline" tone="accent">For you, today</Text>
            <Text variant="title3" style={{ marginTop: 8 }}>{daily.title} · {daily.minutes} min</Text>
            <Text variant="callout" tone="secondary" style={{ marginTop: 4, marginBottom: 12 }}>{daily.guidance}</Text>
            <PrimaryButton title="Begin when ready" onPress={() => router.push(daily.route as never)} />
            </View>
          </GlassCard>
        ) : null}

        {insight ? (
          <GlassCard>
            <View style={{flexDirection:'row',gap:12,alignItems:'center'}}>
              <View style={{width:56,height:56,borderRadius:16,overflow:'hidden',backgroundColor:hero.surface}} accessible={false}>
                <Image source={cinematic.journalTea} contentFit="cover" cachePolicy="memory-disk" style={{width:'100%',height:'100%'}} />
              </View>
              <Text variant="overline" tone="accent">Reflection</Text>
            </View>
            <Text variant="title3" style={{ marginTop: 8 }}>{insight.headline}</Text>
            <Text variant="callout" tone="secondary" style={{ marginTop: 4 }}>{insight.body}</Text>
            <Text variant="callout" style={{ marginTop: 8 }}>{insight.nextStep}</Text>
          </GlassCard>
        ) : null}

        <View style={{ marginTop: 8, marginBottom: 4 }}>
          <GhostButton
            title="What Coach remembers"
            size="sm"
            onPress={() => router.push('/coach/memory')}
            accessibilityLabel="What Coach remembers"
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
          {PROMPTS.map((prompt) => (
            <PressableScale key={prompt} onPress={() => setDraft(prompt)} haptic="selection" scaleTo={0.96} accessibilityRole="button" accessibilityLabel={prompt}>
              <View style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: colors.glassFillStrong as string, borderWidth: 1, borderColor: colors.glassBorder as string, ...PIXEL.navyShadowSoft }}>
                <Text variant="footnote">{prompt}</Text>
              </View>
            </PressableScale>
          ))}
        </ScrollView>

        {!hydrated ? (
          <View accessible accessibilityLabel="Loading coach" accessibilityState={{ busy: true }}>
            <SkeletonCard withAvatar />
          </View>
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
            {visibleMessages.map((m, i) => (
              <ChatMessageBubble key={m.id} mine={m.role === 'user'} reveal={m.role !== 'user' && i === visibleMessages.length - 1}>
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