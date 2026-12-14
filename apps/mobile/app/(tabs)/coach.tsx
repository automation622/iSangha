import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  GhostButton,
  GlassCard,
  PressableScale,
  PrimaryButton,
  SecondaryButton,
  Text,
  TextField,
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

const MOOD_OPTIONS: { value: MoodValue; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'okay', label: 'Okay' },
  { value: 'good', label: 'Good' },
];

export default function CoachTab() {
  const router = useRouter();
  const toast = useToast();
  const { colors, radius } = useTheme();
  const { hydrated, moodCheckIns, coachMessages, logMood, sendCoachMessage } = useApp();

  const [draft, setDraft] = useState('');
  const [sosOpen, setSosOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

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

  const latestCoachWithPractitioner = useMemo(() => {
    for (let i = sortedMessages.length - 1; i >= 0; i -= 1) {
      const m = sortedMessages[i]!;
      if (m.role === 'coach' && m.practitionerId) return m;
    }
    return null;
  }, [sortedMessages]);

  const onMood = (mood: MoodValue) => {
    logMood(mood);
    toast.show({
      title: mood === 'low' ? 'Logged — take it gently' : mood === 'good' ? "Glad you're here" : 'Check-in saved',
      tone: 'success',
    });
  };

  const send = () => {
    const result = sendCoachMessage(draft);
    setDraft('');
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
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', flex: 1 }}>
            <View style={{ flex: 1 }}>
              <TextField
                label="Message"
                hideLabel
                placeholder="Share what's on your mind"
                value={draft}
                onChangeText={setDraft}
                maxLength={1000}
              />
            </View>
            <PrimaryButton title="Send" size="md" disabled={!draft.trim()} onPress={send} />
          </View>
        }
      >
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
          <View style={{ gap: 10, paddingVertical: 8 }}>
            <View
              style={{
                height: 72,
                borderRadius: radius.lg,
                backgroundColor: colors.glassFillStrong as string,
              }}
            />
            <View
              style={{
                height: 56,
                borderRadius: radius.lg,
                backgroundColor: colors.glassFillStrong as string,
                width: '70%',
              }}
            />
          </View>
        ) : sortedMessages.length === 0 ? (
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
            {sortedMessages.map((m) => {
              const mine = m.role === 'user';
              return (
                <View
                  key={m.id}
                  style={{
                    alignSelf: mine ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: radius.lg,
                    backgroundColor: mine
                      ? (colors.accentSoft as string)
                      : (colors.glassFillStrong as string),
                    borderWidth: 1,
                    borderColor: mine ? (colors.accent as string) : (colors.separator as string),
                  }}
                >
                  <Text variant="body">{m.body}</Text>
                </View>
              );
            })}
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
