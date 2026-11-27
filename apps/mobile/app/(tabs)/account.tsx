import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { AnimatedPressable } from '../../components/motion/AnimatedPressable';
import { ProgressRing } from '../../components/motion/ProgressRing';
import { BrandGradient } from '../../components/brand/BrandGradient';
import { LogoMark } from '../../components/brand/LogoMark';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function AccountTab() {
  const router = useRouter();
  const {
    displayName,
    soulSyncPercent,
    karmaBalance,
    achievementScore,
    earnedBadges,
    logout,
  } = useApp();
  const { colors, fontSize, spacing } = useTheme();

  const rows: { label: string; href: string }[] = [
    { label: 'Edit profile', href: '/account/profile' },
    { label: 'Identity verification', href: '/account/verify-identity' },
    { label: 'Practices', href: '/practices' },
    { label: 'Courses', href: '/courses' },
    { label: 'Karma insights', href: '/account/karma' },
    { label: 'Pending feedback', href: '/karma/pending' },
    { label: 'Karma ledger', href: '/account/ledger' },
    { label: 'Achievements', href: '/account/achievements' },
    { label: 'Settings', href: '/settings' },
    { label: 'Help & Support', href: '/help' },
  ];

  return (
    <Screen title="Account" showTabs>
      <BrandGradient variant="rainbow" style={{ borderRadius: 24, padding: spacing.lg, marginBottom: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <LogoMark size={52} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading3, color: '#fff' }}>
              {displayName}
            </Text>
            <Text style={{ fontFamily: 'Barlow_500Medium', fontSize: fontSize.bodySmall, color: 'rgba(255,255,255,0.85)' }}>
              Soul Sync {soulSyncPercent}% · {earnedBadges.length} badges
            </Text>
          </View>
          <ProgressRing
            progress={(achievementScore ?? 4.2) / 5}
            size={56}
            centerText={achievementScore?.toFixed(1) ?? '4.2'}
            onDark
          />
        </View>
        <View
          style={{
            marginTop: spacing.md,
            backgroundColor: 'rgba(255,255,255,0.15)',
            borderRadius: 16,
            padding: spacing.md,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ fontFamily: 'Barlow_600SemiBold', color: '#fff' }}>Karma balance</Text>
          <Text style={{ fontFamily: 'Barlow_700Bold', color: '#fff', fontSize: fontSize.bodyLarge }}>{karmaBalance}</Text>
        </View>
      </BrandGradient>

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
          <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.textPrimary }}>Soul Sync profile</Text>
          <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.bodySmall }}>
            {soulSyncPercent}% complete · Tap to refine matching
          </Text>
        </View>
      </AnimatedPressable>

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

      <PrimaryButton
        title="Log out"
        onPress={async () => {
          await logout();
          router.replace('/onboarding/login');
        }}
      />
    </Screen>
  );
}