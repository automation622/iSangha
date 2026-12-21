import { useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppBackground,
  GlassSurface,
  IconButton,
  ListGroup,
  ListRow,
  PressableScale,
  ProgressRing,
  StatTile,
  Text,
} from '@isangha/ui';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { SosSheet } from '../../components/SosSheet';
import { ProfileCard } from '../../components/account/ProfileCard';
import { NAV_BAR_HEIGHT, useTabBarClearance } from '../../components/shell/layout';
import { useApp } from '../../lib/AppContext';
import { formatScore } from '../../lib/format';
import { useTheme } from '../../lib/theme';

const BADGE_TOTAL = 5;
const HEADER_COLLAPSE = 80;
const ROW_PRESS_SCALE = 0.985;

function useAndroidLegacyGlass(): boolean {
  return Platform.OS === 'android' && Platform.Version < 31;
}

function TactileListRow(props: React.ComponentProps<typeof ListRow>) {
  if (props.onPress && props.switchValue == null) {
    const { onPress, ...rest } = props;
    return (
      <PressableScale scaleTo={ROW_PRESS_SCALE} onPress={onPress} accessibilityRole="button">
        <ListRow {...rest} onPress={undefined} trailing={props.trailing ?? 'chevron'} />
      </PressableScale>
    );
  }
  return <ListRow {...props} />;
}

function AccountScroll({
  title,
  headerRight,
  children,
}: {
  title: string;
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  const { colors, layout, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const tabClearance = useTabBarClearance();
  const legacyGlass = useAndroidLegacyGlass();
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const largeTitleStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: 1, transform: [{ translateY: 0 }] };
    return {
      opacity: interpolate(scrollY.value, [0, HEADER_COLLAPSE], [1, 0], Extrapolation.CLAMP),
      transform: [
        {
          translateY: interpolate(scrollY.value, [0, HEADER_COLLAPSE], [0, -10], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const compactTitleStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: 0 };
    return {
      opacity: interpolate(scrollY.value, [32, HEADER_COLLAPSE], [0, 1], Extrapolation.CLAMP),
    };
  });

  const padTop = insets.top + NAV_BAR_HEIGHT;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg as string }}>
      <AppBackground variant="default" />
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingTop: padTop + 16,
          paddingHorizontal: layout.gutter,
          paddingBottom: tabClearance,
          gap: layout.contentGap,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={largeTitleStyle}>
          <Text variant="largeTitle">{title}</Text>
        </Animated.View>
        {children}
      </Animated.ScrollView>
      <View
        pointerEvents="box-none"
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: padTop + 4, zIndex: 5 }}
      >
        <GlassSurface
          level="chrome"
          blur={legacyGlass ? false : 'chrome'}
          radius={0}
          elevation="e0"
          padding={0}
          style={{
            flex: 1,
            backgroundColor: legacyGlass ? (colors.glassChromeSolid as string) : undefined,
          }}
        >
          <View
            style={{
              flex: 1,
              paddingTop: insets.top,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 12,
              gap: 8,
            }}
          >
            <View style={{ width: 40 }} />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Animated.View style={compactTitleStyle}>
                <Text variant="headline" numberOfLines={1}>
                  {title}
                </Text>
              </Animated.View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              {headerRight}
            </View>
          </View>
        </GlassSurface>
      </View>
    </View>
  );
}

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
      <AccountScroll
        title="Me"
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
          <TactileListRow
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
          <TactileListRow
            title="Connections"
            subtitle="People you stayed in touch with"
            leading="people-outline"
            onPress={() => router.push('/account/connections')}
          />
          <TactileListRow title="Karma insights" leading="analytics-outline" onPress={() => router.push('/account/karma')} />
          <TactileListRow title="Karma ledger" leading="receipt-outline" onPress={() => router.push('/account/ledger')} />
          <TactileListRow
            title="Achievements"
            leading="trophy-outline"
            value={`${earnedBadges.length} of ${BADGE_TOTAL}`}
            onPress={() => router.push('/account/achievements')}
          />
          {pendingFeedbackSession ? (
            <TactileListRow
              title="Pending feedback"
              leading="chatbubbles-outline"
              badge={1}
              onPress={() => router.push('/karma/pending')}
            />
          ) : null}
        </ListGroup>
        <ListGroup title="Practice and community">
          <TactileListRow title="Practices" leading="leaf-outline" onPress={() => router.push('/practices')} />
          <TactileListRow title="Courses" leading="book-outline" onPress={() => router.push('/courses')} />
          <TactileListRow
            title="Practitioners"
            leading="flower-outline"
            onPress={() => router.push('/practitioners')}
          />
          <TactileListRow title="My rooms" leading="people-outline" onPress={() => router.push('/rooms/my')} />
          <TactileListRow title="My posts" leading="document-text-outline" onPress={() => router.push('/feeds/my')} />
        </ListGroup>
        <ListGroup title="Safety and support">
          <TactileListRow
            title="Identity verification"
            leading="shield-checkmark-outline"
            value={verifyValue}
            onPress={() => router.push('/account/verify-identity')}
          />
          <TactileListRow title="Help & support" leading="help-circle-outline" onPress={() => router.push('/help')} />
          <TactileListRow
            title="Support iSangha"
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
        <ListGroup>
          <TactileListRow
            title="Log out"
            leading="log-out-outline"
            destructive
            onPress={() => setLogoutOpen(true)}
          />
        </ListGroup>
        <Text variant="caption" tone="tertiary" align="center">
          iSangha 1.0.0
        </Text>
      </AccountScroll>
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