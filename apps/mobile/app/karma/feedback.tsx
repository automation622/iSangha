import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Banner,
  GhostButton,
  PrimaryButton,
  SegmentedProgress,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { FeedbackRatings, allRated, toSubmitScores, unratedKarma } from '../../components/karma/FeedbackRatings';
import { PersonCard } from '../../components/karma/PersonCard';
import { EmptyState } from '../../components/ui/EmptyState';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import { firstName } from '../../lib/format';

export default function KarmaFeedback() {
  const router = useRouter();
  const {
    submitKarma,
    pendingFeedbackSession,
    finishFeedbackIfComplete,
    sessionParticipants,
    activeCallSessionId,
    getUser,
    getRoom,
  } = useApp();

  const subjects = useMemo(
    () => [...sessionParticipants.filter((id) => id !== CURRENT_USER_ID), CURRENT_USER_ID],
    [sessionParticipants],
  );

  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState(unratedKarma);
  const [error, setError] = useState<'same' | 'other' | null>(null);
  const [finishLaterOpen, setFinishLaterOpen] = useState(false);

  const room = getRoom(pendingFeedbackSession?.replace('session-', ''));
  const subjectId = subjects[index];
  const subject = getUser(subjectId);
  const isSelf = subjectId === CURRENT_USER_ID;
  const isHost = room?.hostId === subjectId;

  const sessionId = pendingFeedbackSession ?? activeCallSessionId ?? undefined;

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

  const onSubmit = () => {
    if (!allRated(scores)) return;
    const res = submitKarma(subjectId, toSubmitScores(scores));
    if (!res.ok) {
      setError(res.error === 'same_rating_blocked' ? 'same' : 'other');
      return;
    }
    setError(null);
    setScores(unratedKarma());
    if (index < subjects.length - 1) {
      setIndex(index + 1);
    } else if (res.sessionComplete) {
      finishFeedbackIfComplete();
      router.replace('/(tabs)/home');
    }
  };

  return (
    <Screen
      title="Reflect"
      header="compact"
      back={false}
      sessionId={sessionId}
      footer={
        <View style={{ gap: 8, flex: 1 }}>
          {!allRated(scores) ? (
            <Text variant="caption" tone="tertiary" align="center">
              Rate all five to continue
            </Text>
          ) : null}
          <PrimaryButton title={primaryTitle} size="lg" fullWidth disabled={!allRated(scores)} onPress={onSubmit} />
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
            label="Feedback progress"
          />
        </View>
        <Text variant="caption" tone="tertiary">
          {index + 1} of {subjects.length}
        </Text>
      </View>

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

      <FeedbackRatings
        scores={scores}
        onChange={(d, v) => setScores((s) => ({ ...s, [d]: v }))}
      />

      <ConfirmSheet
        visible={finishLaterOpen}
        title="Finish later?"
        message="You'll need to finish before joining your next room."
        confirmLabel="Finish later"
        cancelLabel="Keep going"
        onConfirm={() => {
          setFinishLaterOpen(false);
          router.replace('/(tabs)/home');
        }}
        onCancel={() => setFinishLaterOpen(false)}
      />
    </Screen>
  );
}