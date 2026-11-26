import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BlockerCard, PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { AnimatedPressable } from '../../components/motion/AnimatedPressable';
import { ProgressRing } from '../../components/motion/ProgressRing';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function AccountTab() {
  const router = useRouter();
  const {
    displayName,
    soulSyncPercent,
    soulSyncBlocked,
    karmaBalance,
    achievementScore,
    earnedBadges,
  } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  const rows: { label: string; href: string }[] = [
    { label: 'Practices', href: '/practices' },
    { label: 'Courses', href: '/courses' },
    { label: 'Karma insights', href: '/account/karma' },
    { label: 'Karma ledger', href: '/account/ledger' },
    { label: 'Achievements', href: '/account/achievements' },
    { label: 'Settings', href: '/settings' },
    { label: 'Help & Support', href: '/settings' },
  ];

  return (
    <Screen title="Account" showTabs>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: colors.baseBlue2,
          }}
          accessibilityLabel="Profile photo"
        />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
            {displayName}
          </Text>
          <Text style={{ fontFamily: 'Barlow_500Medium', color: colors.actionPrimary, fontSize: fontSize.bodySmall }}>
            View & edit profile
          </Text>
        </View>
        <ProgressRing progress={Math.min(1, (achievementScore ?? 0) / 5)} size={52} />
      </View>

      <AnimatedPressable onPress={() => router.push('/soul-sync')}>
        <View
          style={{
            backgroundColor: colors.baseBlue2,
            borderRadius: 16,
            padding: spacing.md,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.textPrimary }}>Soul Sync</Text>
          <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.bodySmall }}>
            {soulSyncPercent}% · Keep updating & stay close
          </Text>
        </View>
      </AnimatedPressable>

      {soulSyncBlocked ? (
        <BlockerCard
          title="Soul Sync incomplete"
          body="Finish Soul Sync to unlock rooms and matching."
          actionLabel="Update Soul Sync"
          onAction={() => router.push('/soul-sync')}
        />
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          padding: spacing.md,
          backgroundColor: colors.surface,
          borderRadius: 16,
          borderColor: colors.border,
          borderWidth: 1,
        }}
      >
        <Text style={{ fontFamily: 'Barlow_600SemiBold', color: colors.textPrimary }}>Karma balance</Text>
        <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.actionPrimary }}>{karmaBalance}</Text>
      </View>

      <Text style={{ fontFamily: 'Barlow_500Medium', color: colors.textSecondary }}>
        {earnedBadges.length} badges earned
      </Text>

      {rows.map((row) => (
        <AnimatedPressable
          key={row.label}
          onPress={() => router.push(row.href)}
          style={{
            minHeight: 48,
            justifyContent: 'center',
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            paddingVertical: spacing.sm,
          }}
        >
          <Text style={{ fontFamily: 'Barlow_600SemiBold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
            {row.label}
          </Text>
        </AnimatedPressable>
      ))}

      <PrimaryButton title="Log out (mock)" onPress={() => router.replace('/onboarding/login')} />
    </Screen>
  );
}