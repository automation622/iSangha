import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  FadeIn,
  FadeInDown,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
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
import { feedback } from '../../lib/feedback';
import { defaultFeatureFlags } from '../../lib/featureFlags';


function QuickReflectionChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors, radius, reduceMotion } = useTheme();
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? selected
        ? 1
        : 0
      : withTiming(selected ? 1 : 0, { duration: 160 });
  }, [progress, reduceMotion, selected]);

  const chipStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.separator as string, colors.accent as string],
    ),
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.glassFillStrong as string, colors.accentSoft as string],
    ),
  }));

  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      progress.value,
      [0, 1],
      [colors.text as string, colors.textAccent as string],
    ),
  }));

  return (
    <PressableScale
      onPress={onPress}
      haptic="selection"
      scaleTo={0.985}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
    >
      <Animated.View
        style={[
          {
            minHeight: 56,
            paddingHorizontal: 18,
            paddingVertical: 14,
            borderRadius: radius.lg,
            // Border width reserved at 1.5 in both states: no layout shift.
            borderWidth: 1.5,
            alignItems: 'center',
            justifyContent: 'center',
          },
          chipStyle,
        ]}
      >
        <Animated.Text
          style={[
            labelStyle,
            { fontFamily: 'Barlow_600SemiBold', fontSize: 17, lineHeight: 22 },
          ]}
        >
          {label}
        </Animated.Text>
      </Animated.View>
    </PressableScale>
  );
}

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
          body="After your next circle, there will be a quiet moment to reflect here."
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
      feedback('warning');
      setError(res.error === 'same_rating_blocked' ? 'same' : 'other');
      return;
    }
    feedback('success');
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
              Choose whatever feels truest — there is no wrong answer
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
        message="Take your time. A short reflection helps keep circles caring, and opens your next room."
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
        {QUICK_REFLECTION_VALUES.map((value, chipIndex) => (
          <Animated.View
            key={value}
            entering={
              reduceMotion
                ? undefined
                : FadeInDown.delay(Math.min(chipIndex, 5) * 40)
                    .springify()
                    .damping(18)
                    .stiffness(300)
            }
          >
            <QuickReflectionChip
              label={QUICK_REFLECTION_LABELS[value]}
              selected={quick === value}
              onPress={() => setQuick(value)}
            />
          </Animated.View>
        ))}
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
        <Animated.View entering={reduceMotion ? undefined : FadeIn.duration(160)}>
          <FeedbackRatings
            scores={scores}
            onChange={(d, v) => setScores((s) => ({ ...s, [d]: v }))}
          />
        </Animated.View>
      ) : (
        <GhostButton title="Add detail" onPress={() => setShowDetail(true)} />
      )}

      {showDetail && !legacyDetail ? (
        <PressableScale scaleTo={0.97} haptic="selection" onPress={() => setShowDetail(false)} accessibilityRole="button" accessibilityLabel="Hide detail" hitSlop={12} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Text variant="footnote" tone="tertiary" align="center">
            Hide detail
          </Text>
        </PressableScale>
      ) : null}

      <ConfirmSheet
        visible={finishLaterOpen}
        title="Finish later?"
        message="That is okay. This reflection will wait here, and it opens your next room when you return."
        confirmLabel="Finish later"
        cancelLabel="Stay and reflect"
        onConfirm={() => {
          setFinishLaterOpen(false);
          router.replace('/(tabs)/rooms');
        }}
        onCancel={() => setFinishLaterOpen(false)}
      />
    </Screen>
  );
}
