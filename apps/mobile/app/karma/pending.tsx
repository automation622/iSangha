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
      title="Pending feedback"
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
            Your reflections help keep rooms caring. Finish them to join your next room.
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
                  Today · {peopleCount} people to reflect on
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
            tone="warning"
            title="Your feedback matters, members are waiting for it."
            message="Complete feedback to unlock yourself."
            actionLabel="Start"
            onAction={() => router.push('/karma/feedback')}
          />
        </>
      ) : (
        <EmptyState
          illustration="caughtUp"
          title="You're all caught up"
          body="After each room, you'll reflect on it here."
          actionLabel="Browse rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      )}
    </Screen>
  );
}