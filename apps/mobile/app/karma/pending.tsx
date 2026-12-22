import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { AvatarStack, Banner, GlassCard, PrimaryButton, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CoverArt } from '../../components/ui/CoverArt';
import { EmptyState } from '../../components/ui/EmptyState';
import { categoryCoverVariant } from '../../components/rooms/roomHelpers';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { CURRENT_USER_ID } from '../../lib/seed';

export default function PendingKarmaScreen() {
  const router = useRouter();
  const { categoryCover, radius } = useTheme();
  const { pendingFeedbackRoom, pendingFeedbackSession, sessionParticipants, getUser } = useApp();

  const pending = pendingFeedbackSession != null && pendingFeedbackRoom;
  const peopleCount = sessionParticipants.filter((id) => id !== CURRENT_USER_ID).length + 1;

  return (
    <Screen
      title="A reflection, waiting gently"
      header="compact"
      back
      footer={
        pending ? (
          <PrimaryButton title="Start reflecting" size="lg" fullWidth onPress={() => router.push('/karma/feedback')} />
        ) : undefined
      }
    >
      {pending ? (
        <>
          <Text variant="callout" tone="secondary">
            When you are ready, a short reflection helps keep circles caring — and opens your next room.
          </Text>
          <GlassCard padding={16} onPress={() => router.push('/karma/feedback')}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <CoverArt
                variant={
                  pendingFeedbackRoom.coverVariant ??
                  categoryCoverVariant(pendingFeedbackRoom.category, categoryCover)
                }
                height={48}
                radius={radius.md}
                style={{ width: 48 }}
              />
              <View style={{ flex: 1, gap: 4 }}>
                <Text variant="headline">{pendingFeedbackRoom.title}</Text>
                <Text variant="footnote" tone="secondary">
                  Today · {peopleCount} people you sat with
                </Text>
                <AvatarStack
                  size="sm"
                  names={[
                    ...sessionParticipants.map((id) => getUser(id).name),
                    'You',
                  ]}
                />
              </View>
            </View>
          </GlassCard>
          <Banner
            tone="info"
            title="No hurry — this is here when you are ready"
            message="A few honest moments help everyone feel held. Reflecting opens your next room."
            actionLabel="Reflect now"
            onAction={() => router.push('/karma/feedback')}
          />
        </>
      ) : (
        <EmptyState
          illustration="caughtUp"
          title="Nothing waiting — rest easy"
          body="After a circle, there will be a quiet moment to reflect here. Until then, nothing is owed."
          actionLabel="Browse rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      )}
    </Screen>
  );
}