import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, BlockerCard } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { seedUsers } from '../../lib/seed';

export default function PendingKarmaScreen() {
  const router = useRouter();
  const { pendingFeedbackSession, sessionParticipants, karmaCompleteForSession } = useApp();
  const { colors, fontSize, spacing } = useTheme();
  const sessionId = pendingFeedbackSession ?? 'session-mock';
  const complete = karmaCompleteForSession(sessionId);

  return (
    <Screen title="Pending feedback" subtitle="Rate your last room" showSos={false}>
      {!pendingFeedbackSession ? (
        <BlockerCard
          title="You're all caught up"
          body="No karma feedback is waiting. Join a room to receive new ratings prompts."
          actionLabel="Browse rooms"
          onAction={() => router.push('/(tabs)/rooms')}
        />
      ) : (
        <>
          <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary }}>
            Session {sessionId}
          </Text>
          <View style={{ gap: spacing.sm }}>
            {sessionParticipants.map((pid) => {
              const name = seedUsers.find((u) => u.id === pid)?.name ?? pid;
              return (
                <View
                  key={pid}
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: colors.border,
                    padding: spacing.md,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontFamily: 'Barlow_600SemiBold', color: colors.textPrimary }}>{name}</Text>
                  <Text style={{ fontFamily: 'Barlow_500Medium', color: colors.actionPrimary, fontSize: fontSize.bodySmall }}>
                    Rate →
                  </Text>
                </View>
              );
            })}
          </View>
          <PrimaryButton
            title={complete ? 'Feedback complete' : 'Open rating form'}
            onPress={() => router.push('/karma/feedback')}
            disabled={complete}
          />
        </>
      )}
    </Screen>
  );
}