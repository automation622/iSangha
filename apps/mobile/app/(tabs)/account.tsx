import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  IconButton,
  ListGroup,
  ListRow,
  ProgressRing,
  StatTile,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { SosSheet } from '../../components/SosSheet';
import { ProfileCard } from '../../components/account/ProfileCard';
import { useApp } from '../../lib/AppContext';
import { formatScore } from '../../lib/format';

const BADGE_TOTAL = 5;

export default function AccountTab() {
  const router = useRouter();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const {
    soulSyncPercent,
    karmaBalance,
    achievementScore,
    earnedBadges,
    logout,
    pendingFeedbackSession,
    verificationStatus,
  } = useApp();

  const verifyValue =
    verificationStatus === 'verified'
      ? 'Verified'
      : verificationStatus === 'pending'
        ? 'In review'
        : 'Not verified';

  return (
    <>
      <Screen
        title="Me"
        showTabs
        headerRight={
          <IconButton
            icon="settings-outline"
            variant="ghost"
            accessibilityLabel="Settings"
            onPress={() => router.push('/settings')}
          />
        }
      >
        <ProfileCard />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <StatTile
            label="Karma"
            value={String(karmaBalance)}
            icon="sparkles"
            tone="karma"
            onPress={() => router.push('/account/ledger')}
          />
          <StatTile
            label="Peer score"
            value={formatScore(achievementScore)}
            icon="ribbon-outline"
            onPress={() => router.push('/account/karma')}
          />
          <StatTile
            label="Badges"
            value={`${earnedBadges.length}/${BADGE_TOTAL}`}
            icon="trophy-outline"
            onPress={() => router.push('/account/achievements')}
          />
        </View>
        <ListGroup title="Your journey">
          <ListRow
            title="Soul Sync"
            subtitle={`${soulSyncPercent}% · Matching preferences`}
            leading={
              <ProgressRing
                value={soulSyncPercent / 100}
                size={32}
                label={`Soul Sync ${soulSyncPercent} percent`}
              />
            }
            onPress={() => router.push('/soul-sync')}
          />
          <ListRow
            title="Connections"
            subtitle="People you stayed in touch with"
            leading="people-outline"
            onPress={() => router.push('/account/connections')}
          />
          <ListRow title="Karma insights" leading="analytics-outline" onPress={() => router.push('/account/karma')} />
          <ListRow title="Karma ledger" leading="receipt-outline" onPress={() => router.push('/account/ledger')} />
          <ListRow
            title="Achievements"
            leading="trophy-outline"
            value={`${earnedBadges.length} of ${BADGE_TOTAL}`}
            onPress={() => router.push('/account/achievements')}
          />
          {pendingFeedbackSession ? (
            <ListRow
              title="Pending feedback"
              leading="chatbubbles-outline"
              badge={1}
              onPress={() => router.push('/karma/pending')}
            />
          ) : null}
        </ListGroup>
        <ListGroup title="Practice and community">
          <ListRow title="Practices" leading="leaf-outline" onPress={() => router.push('/practices')} />
          <ListRow title="Courses" leading="book-outline" onPress={() => router.push('/courses')} />
          <ListRow
            title="Practitioners"
            leading="flower-outline"
            onPress={() => router.push('/practitioners')}
          />
          <ListRow title="My rooms" leading="people-outline" onPress={() => router.push('/rooms/my')} />
          <ListRow title="My posts" leading="document-text-outline" onPress={() => router.push('/feeds/my')} />
        </ListGroup>
        <ListGroup title="Safety and support">
          <ListRow
            title="Identity verification"
            leading="shield-checkmark-outline"
            value={verifyValue}
            onPress={() => router.push('/account/verify-identity')}
          />
          <ListRow title="Help & support" leading="help-circle-outline" onPress={() => router.push('/help')} />
          <ListRow
            title="Support iSangha"
            leading="heart-outline"
            onPress={() => router.push('/account/support')}
          />
          <ListRow
            title="Crisis resources"
            leading="heart-circle-outline"
            leadingTone="sos"
            onPress={() => setSosOpen(true)}
          />
        </ListGroup>
        <ListGroup>
          <ListRow
            title="Log out"
            leading="log-out-outline"
            destructive
            onPress={() => setLogoutOpen(true)}
          />
        </ListGroup>
        <Text variant="caption" tone="tertiary" align="center">
          iSangha 1.0.0
        </Text>
      </Screen>
      <ConfirmSheet
        visible={logoutOpen}
        title="Log out?"
        message="You'll return to the welcome screen. Progress saved on this device will be cleared."
        confirmLabel="Log out"
        cancelLabel="Stay"
        tone="danger"
        onConfirm={async () => {
          setLogoutOpen(false);
          await logout();
          router.replace('/onboarding/splash');
        }}
        onCancel={() => setLogoutOpen(false)}
      />
      <SosSheet visible={sosOpen} onClose={() => setSosOpen(false)} />
    </>
  );
}