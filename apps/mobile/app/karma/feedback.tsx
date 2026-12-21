import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import {
  Banner,
  GhostButton,
  PrimaryButton,
  SegmentedProgress,
  Text,
  TextField,
  ListRow,
  PressableScale,
} from '@isangha/ui';
import {
  QUICK_REFLECTION_LABELS,
  QUICK_REFLECTION_VALUES,
  isFeatureEnabled,
  reflectionSubjects,
  type QuickReflectionValue,
} from '@isangha/shared';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { FeedbackRatings, allRated, toSubmitScores, unratedKarma } from '../../components/karma/FeedbackRatings';
import { PersonCard } from '../../components/karma/PersonCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import { firstName } from '../../lib/format';
import { useTheme } from '../../lib/theme';
import { defaultFeatureFlags } from '../../lib/featureFlags';

export default function KarmaFeedback() {
  const router = useRouter();
  const { colors, radius, reduceMotion } = useTheme();
  const {
    submitQuickReflection,
    pendingFeedbackSession,
    pendingFeedbackRoom,
    finishFeedbackIfComplete,
    sessionParticipants,
    activeCallSessionId,
    getUser,
  } = useApp();

  const subjects = useMemo(
    () => reflectionSubjects(sessionParticipants, CURRENT_USER_ID),
    [sessionParticipants],
  );

  const legacyDetail = isFeatureEnabled(defaultFeatureFlags, 'legacyDetailedFeedback');

  const [index, setIndex] = useState(0);
  const [quick, setQuick] = useState<QuickReflectionValue | null>(null);
  const [concernNote, setConcernNote] = useState('');
  const [stayInTouch, setStayInTouch] = useState(false);
  const [showDetail, setShowDetail] = useState(legacyDetail);
  const [scores, setScores] = useState(unratedKarma);
  const [error, setError] = useState<'same' | 'other' | null>(null);
  const [finishLaterOpen, setFinishLaterOpen] = useState(false);

  const room = pendingFeedbackRoom;
  const subjectId = subjects[index];
  const subject = getUser(subjectId);
  const isSelf = subjectId === CURRENT_USER_ID;
  const isHost = room?.hostId === subjectId;

  const sessionId = pendingFeedbackSession ?? activeCallSessionId ?? undefined;

  const resetSubjectLocal = () => {
    setQuick(null);
    setConcernNote('');
    setStayInTouch(false);
    setShowDetail(legacyDetail);
    setScores(unratedKarma());
    setError(null);
  };

  if (!pendingFeedbackSession) {
    return (
      <Screen title="Reflect" header="compact" back={false}>
        <EmptyState
          illustration="caughtUp"
          title="Nothing to reflect on"
          body="You'll be asked for feedback after your next room."
          actionLabel="Browse rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      </Screen>
    );
  }

  const nextId = subjects[index + 1];
  const nextName = nextId ? getUser(nextId).name : null;
  const primaryTitle =
    index < subjects.length - 1
      ? nextId === CURRENT_USER_ID
        ? 'Next: You'
        : `Next: ${firstName(nextName ?? 'them')}`
      : 'Finish';

  const canContinue = quick != null && (!showDetail || allRated(scores));

  const onSubmit = () => {
    if (!quick) return;
    const res = submitQuickReflection(subjectId, quick, {
      detail: showDetail && allRated(scores) ? toSubmitScores(scores) : undefined,
      stayInTouch: !isSelf && stayInTouch,
      concernNote: quick === 'concern' && concernNote.trim() ? concernNote.trim() : undefined,
    });
    if (!res.ok) {
      setError(res.error === 'same_rating_blocked' ? 'same' : 'other');
      return;
    }
    if (index < subjects.length - 1) {
      setIndex(index + 1);
      resetSubjectLocal();
    } else if (res.sessionComplete) {
      finishFeedbackIfComplete();
      router.replace('/(tabs)/rooms');
    }
  };

  return (
    <Screen
      title="Reflect"
      header="compact"
      back={false}
      sessionId={sessionId}
      keyboardAware
      footer={
        <View style={{ gap: 8, flex: 1 }}>
          {!quick ? (
            <Text variant="caption" tone="tertiary" align="center">
              Choose how it felt to continue
            </Text>
          ) : null}
          <PrimaryButton
            title={primaryTitle}
            size="lg"
            fullWidth
            disabled={!canContinue}
            onPress={onSubmit}
          />
        </View>
      }
      headerLeft={
        <GhostButton title="Finish later" onPress={() => setFinishLaterOpen(true)} />
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <SegmentedProgress
            total={subjects.length}
            completed={index}
            current={index}
            label="Reflection progress"
          />
        </View>
        <Text variant="caption" tone="tertiary">
          {index + 1} of {subjects.length}
        </Text>
      </View>

      <Banner
        tone="info"
        title="Reflection keeps rooms caring"
        message="A quick reflection is required before you can join your next room."
      />

      <PersonCard name={subject.name} isSelf={isSelf} isHost={!!isHost} />

      {error === 'same' ? (
        <Banner
          tone="warning"
          title={`These match ratings you already gave ${firstName(subject.name)}`}
          message="Change at least one rating to update them."
        />
      ) : null}
      {error === 'other' ? (
        <Banner tone="warning" title="We couldn't save that" message="Please try again." />
      ) : null}

      <View style={{ gap: 10 }}>
        {QUICK_REFLECTION_VALUES.map((value, chipIndex) => {
          const selected = quick === value;
          return (
            <Animated.View
              key={value}
              entering={
                reduceMotion
                  ? undefined
                  : FadeInDown.delay(Math.min(chipIndex, 5) * 40)
                      .duration(200)
                      .springify()
                      .damping(18)
                      .stiffness(220)
              }
            >
              <PressableScale
                onPress={() => setQuick(value)}
                haptic="selection"
                scaleTo={0.985}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={QUICK_REFLECTION_LABELS[value]}
              >
                <View
                  style={{
                    minHeight: 56,
                    paddingHorizontal: 18,
                    paddingVertical: 14,
                    borderRadius: radius.lg,
                    borderWidth: selected ? 1.5 : 1,
                    borderColor: selected ? (colors.accent as string) : (colors.separator as string),
                    backgroundColor: selected
                      ? (colors.accentSoft as string)
                      : (colors.glassFillStrong as string),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text variant="headline" tone={selected ? 'accent' : 'primary'}>
                    {QUICK_REFLECTION_LABELS[value]}
                  </Text>
                </View>
              </PressableScale>
            </Animated.View>
          );
        })}
      </View>

      {quick === 'concern' ? (
        <TextField
          label="What happened?"
          optional
          multiline
          minRows={2}
          maxLength={280}
          placeholder="Private — only for safety review"
          value={concernNote}
          onChangeText={setConcernNote}
          helperText="Optional. Stays private."
        />
      ) : null}

      {!isSelf ? (
        <ListRow
          title="Stay in touch?"
          subtitle="If they opt in too, you can message after the room."
          switchValue={stayInTouch}
          onSwitchChange={setStayInTouch}
        />
      ) : null}

      {showDetail ? (
        <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(200)}>
          <FeedbackRatings
            scores={scores}
            onChange={(d, v) => setScores((s) => ({ ...s, [d]: v }))}
          />
        </Animated.View>
      ) : (
        <GhostButton title="Add detail" onPress={() => setShowDetail(true)} />
      )}

      {showDetail && !legacyDetail ? (
        <Pressable onPress={() => setShowDetail(false)} accessibilityRole="button">
          <Text variant="footnote" tone="tertiary" align="center">
            Hide detail
          </Text>
        </Pressable>
      ) : null}

      <ConfirmSheet
        visible={finishLaterOpen}
        title="Finish later?"
        message="You'll need to finish before joining your next room."
        confirmLabel="Finish later"
        cancelLabel="Keep going"
        onConfirm={() => {
          setFinishLaterOpen(false);
          router.replace('/(tabs)/rooms');
        }}
        onCancel={() => setFinishLaterOpen(false)}
      />
    </Screen>
  );
}
