import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  IconButton,
  ListGroup,
  ListRow,
  PressableScale,
  ProgressRing,
  SkeletonCard,
  StatTile,
  Text,
} from '@isangha/ui';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { SosSheet } from '../../components/SosSheet';
import { ProfileCard } from '../../components/account/ProfileCard';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/brand/LogoMark';
import { CinematicHero, TAB_HERO_HEIGHT } from '../../components/product/Cinematic';
import { cinematic } from '../../lib/cinematic';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { useApp } from '../../lib/AppContext';
import { formatScore } from '../../lib/format';

const BADGE_TOTAL = 5;
const ROW_PRESS_SCALE = 0.985;

function TactileListRow(props: React.ComponentProps<typeof ListRow>) {
  if (props.onPress && props.switchValue == null) {
    const { onPress, ...rest } = props;
    return (
      <PressableScale
        scaleTo={ROW_PRESS_SCALE}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={[props.title, props.subtitle, props.value].filter(Boolean).join('. ')}
        accessibilityHint={props.accessibilityHint}
      >
        <ListRow {...rest} onPress={undefined} trailing={props.trailing ?? 'chevron'} />
      </PressableScale>
    );
  }
  return <ListRow {...props} />;
}

export default function AccountTab() {
  const router = useRouter();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const {
    hydrated,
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
        ? 'In gentle review'
        : 'Not verified yet';

  return (
    <>
      <Screen
        title="Me"
        hero={
          <CinematicHero
            image={cinematic.journalTea}
            eyebrow="Your space"
            title="Practice, held gently"
            subtitle="Your practice, your people, and the quiet record of showing up"
            height={TAB_HERO_HEIGHT}
          />
        }
        headerLeft={<LogoMark variant="glass" size={32} />}
        showTabs
        refreshable={false}
        headerRight={
          <IconButton
            icon="settings-outline"
            variant="ghost"
            accessibilityLabel="Settings"
            onPress={() => router.push('/settings')}
          />
        }
      >
        {!hydrated ? (
          <View accessible accessibilityLabel="Loading your account" accessibilityState={{ busy: true }} style={{ gap: 12 }}>
            <SkeletonCard withAvatar />
            <SkeletonCard />
          </View>
        ) : (
          <>
        <StaggeredFadeIn index={1}>
          <ProfileCard />
        </StaggeredFadeIn>
        <StaggeredFadeIn index={2}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <StatTile
            label="Karma"
            value={String(karmaBalance)}
            icon="sparkles"
            tone="karma"
            onPress={() => router.push('/account/ledger')}
          />
          <StatTile
            label="Milestones"
            value={`${earnedBadges.length}/${BADGE_TOTAL}`}
            icon="trophy-outline"
            onPress={() => router.push('/account/achievements')}
          />
        </View>
        </StaggeredFadeIn>
        <StaggeredFadeIn index={3}>
        <ListGroup title="Your journey">
          <TactileListRow
            title="Soul Sync"
            subtitle="How you like to take part — change anytime"
            leading={
              <ProgressRing
                value={soulSyncPercent / 100}
                size={32}
                label={`Soul Sync ${soulSyncPercent} percent`}
              />
            }
            onPress={() => router.push('/soul-sync')}
          />
          <TactileListRow
            title="Connections"
            subtitle="People you stayed in touch with"
            leading="people-outline"
            onPress={() => router.push('/account/connections')}
          />
          <TactileListRow title="Karma insights" leading="analytics-outline" onPress={() => router.push('/account/karma')} />
          <TactileListRow title="Karma ledger" leading="receipt-outline" onPress={() => router.push('/account/ledger')} />
          <TactileListRow
            title="Gentle milestones"
            leading="trophy-outline"
            value={`${earnedBadges.length} of ${BADGE_TOTAL}`}
            onPress={() => router.push('/account/achievements')}
          />
          {pendingFeedbackSession ? (
            <TactileListRow
              title="A reflection waiting, when you're ready"
              leading="chatbubbles-outline"
              badge={1}
              onPress={() => router.push('/karma/pending')}
            />
          ) : null}
        </ListGroup>
        </StaggeredFadeIn>
        <StaggeredFadeIn index={4}>
        <ListGroup title="Practice and community">
          <TactileListRow title="Explore" leading="compass-outline" onPress={() => router.push('/explore')} />
          <TactileListRow title="Progress" leading="analytics-outline" onPress={() => router.push('/progress')} />
          <TactileListRow title="Breathing" leading="leaf-outline" onPress={() => router.push('/breathing')} />
          <TactileListRow title="Sleep" leading="moon-outline" onPress={() => router.push('/sleep')} />
          <TactileListRow title="Practices" leading="leaf-outline" onPress={() => router.push('/practices')} />
          <TactileListRow title="Courses" leading="book-outline" onPress={() => router.push('/courses')} />
          <TactileListRow
            title="Practitioners"
            leading="flower-outline"
            onPress={() => router.push('/practitioners')}
          />
          <TactileListRow title="Teachings & videos" leading="play-circle-outline" onPress={() => router.push('/practitioners/watch')} />
          <TactileListRow title="Host event or session" leading="add-circle-outline" onPress={() => router.push('/practitioners/host')} />
          <TactileListRow title="Join as practitioner" leading="leaf-outline" onPress={() => router.push('/practitioners/onboard')} />
          <TactileListRow title="My rooms" leading="people-outline" onPress={() => router.push('/rooms/my')} />
          <TactileListRow title="My posts" leading="document-text-outline" onPress={() => router.push('/feeds/my')} />
          <TactileListRow title="Edit profile" leading="person-outline" onPress={() => router.push('/account/profile')} />
          <TactileListRow title="Notifications" leading="notifications-outline" onPress={() => router.push('/notifications')} />
          <TactileListRow title="Create a room" leading="add-circle-outline" onPress={() => router.push('/rooms/create')} />
        </ListGroup>
        </StaggeredFadeIn>
        <StaggeredFadeIn index={5}>
        <ListGroup title="Safety and support">
          <TactileListRow
            title="Identity verification"
            leading="shield-checkmark-outline"
            value={verifyValue}
            onPress={() => router.push('/account/verify-identity')}
          />
          <TactileListRow title="Help & support" leading="help-circle-outline" onPress={() => router.push('/help')} />
          <TactileListRow
            title="Support iSangha (optional)"
            leading="heart-outline"
            onPress={() => router.push('/account/support')}
          />
          <TactileListRow
            title="Crisis resources"
            leading="heart-circle-outline"
            leadingTone="sos"
            onPress={() => setSosOpen(true)}
          />
        </ListGroup>
        </StaggeredFadeIn>
        <StaggeredFadeIn index={6}>
        <ListGroup>
          <TactileListRow
            title="Log out"
            leading="log-out-outline"
            destructive
            onPress={() => setLogoutOpen(true)}
          />
        </ListGroup>
        </StaggeredFadeIn>
        <Text variant="caption" tone="tertiary" align="center">
          iSangha 1.0.0
        </Text>
          </>
        )}
      </Screen>
      <ConfirmSheet
        visible={logoutOpen}
        title="Log out?"
        message="You'll return to the welcome screen, and progress saved on this device will be cleared. You are welcome back anytime."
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