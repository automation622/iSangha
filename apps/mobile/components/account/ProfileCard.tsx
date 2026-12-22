import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Badge, GlassCard, IconButton, PressableScale, Text } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';

export function ProfileCard() {
  const router = useRouter();
  const { displayName, bio, memberSince, verificationStatus } = useApp();

  const verifyTone =
    verificationStatus === 'verified'
      ? 'success'
      : verificationStatus === 'pending'
        ? 'warning'
        : 'neutral';

  const verifyLabel =
    verificationStatus === 'verified'
      ? 'Verified'
      : verificationStatus === 'pending'
        ? 'In gentle review'
        : 'Not verified yet';

  return (
    <GlassCard tint="accent" padding={5}>
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
          <Avatar name={displayName} size="xl" />
          <View style={{ flex: 1, gap: 6 }}>
            <Text variant="title2">{displayName}</Text>
            {verificationStatus === 'not_started' ? (
              <PressableScale
                onPress={() => router.push('/account/verify-identity')}
                accessibilityRole="button"
                accessibilityLabel="Not verified yet. Preview identity verification"
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                style={{ alignSelf: 'flex-start' }}
              >
                <Badge label={verifyLabel} tone={verifyTone} size="sm" />
              </PressableScale>
            ) : (
              <Badge
                label={verifyLabel}
                tone={verifyTone}
                icon={verificationStatus === 'verified' ? 'shield-checkmark' : undefined}
                size="sm"
              />
            )}
            <Text variant="footnote" tone="tertiary">
              With the sangha since {memberSince} — glad you're here
            </Text>
          </View>
          <IconButton
            icon="create-outline"
            variant="glass"
            size={40}
            accessibilityLabel="Edit profile"
            onPress={() => router.push('/account/profile')}
          />
        </View>
        {bio.trim() ? (
          <Text variant="callout" tone="secondary" numberOfLines={2}>
            {bio}
          </Text>
        ) : null}
      </View>
    </GlassCard>
  );
}