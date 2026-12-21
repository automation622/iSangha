import { useEffect, useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppBackground,
  Badge,
  GlassCard,
  GlassSurface,
  IconButton,
  ListGroup,
  ListRow,
  PressableScale,
  SegmentedControl,
  Text,
} from '@isangha/ui';
import { WarningCard } from '../components/safety/WarningCard';
import { ConfirmSheet } from '../components/shell/ConfirmSheet';
import { SosSheet } from '../components/SosSheet';
import { NAV_BAR_HEIGHT } from '../components/shell/layout';
import { useApp } from '../lib/AppContext';
import { useTheme, type ThemeMode } from '../lib/theme';
import { useToast } from '../components/shell/Toast';

const APPEARANCE: { value: ThemeMode; label: string; icon: 'contrast-outline' | 'sunny-outline' | 'moon-outline' }[] = [
  { value: 'system', label: 'System', icon: 'contrast-outline' },
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
];

const HEADER_COLLAPSE = 80;
const ROW_PRESS_SCALE = 0.985;
const ICON_MORPH_MS = 260;

function useAndroidLegacyGlass(): boolean {
  return Platform.OS === 'android' && Platform.Version < 31;
}

function ThemeSunMoonPill({
  isDark,
  onToggle,
}: {
  isDark: boolean;
  onToggle: () => void;
}) {
  const { colors, radius, reduceMotion } = useTheme();
  const sunOpacity = useSharedValue(isDark ? 0 : 1);
  const moonOpacity = useSharedValue(isDark ? 1 : 0);
  const sunRotate = useSharedValue(isDark ? 1 : 0);
  const moonRotate = useSharedValue(isDark ? 0 : 1);

  useEffect(() => {
    if (reduceMotion) {
      sunOpacity.value = isDark ? 0 : 1;
      moonOpacity.value = isDark ? 1 : 0;
      return;
    }
    sunOpacity.value = withTiming(isDark ? 0 : 1, {
      duration: ICON_MORPH_MS,
      easing: Easing.bezier(0.2, 0, 0, 1),
    });
    moonOpacity.value = withTiming(isDark ? 1 : 0, {
      duration: ICON_MORPH_MS,
      easing: Easing.bezier(0.2, 0, 0, 1),
    });
    sunRotate.value = withTiming(isDark ? 1 : 0, { duration: ICON_MORPH_MS });
    moonRotate.value = withTiming(isDark ? 0 : 1, { duration: ICON_MORPH_MS });
  }, [isDark, moonOpacity, moonRotate, reduceMotion, sunOpacity, sunRotate]);

  const sunStyle = useAnimatedStyle(() => ({
    opacity: sunOpacity.value,
    transform: [{ rotate: `${sunRotate.value * 90}deg` }, { scale: 1 - sunRotate.value * 0.15 }],
    position: 'absolute',
  }));
  const moonStyle = useAnimatedStyle(() => ({
    opacity: moonOpacity.value,
    transform: [{ rotate: `${(1 - moonRotate.value) * -90}deg` }, { scale: 0.85 + moonRotate.value * 0.15 }],
    position: 'absolute',
  }));

  return (
    <PressableScale
      onPress={onToggle}
      haptic="selection"
      scaleTo={ROW_PRESS_SCALE}
      accessibilityRole="switch"
      accessibilityState={{ checked: isDark }}
      accessibilityLabel={isDark ? 'Switch to light appearance' : 'Switch to dark appearance'}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: 12,
          paddingHorizontal: 14,
          borderRadius: radius.lg,
          backgroundColor: colors.glassFillStrong as string,
          borderWidth: 1,
          borderColor: colors.separator as string,
        }}
      >
        <View>
          <Text variant="bodyStrong">Calm theme</Text>
          <Text variant="footnote" tone="secondary">
            {isDark ? 'Dark mode' : 'Light mode'}
          </Text>
        </View>
        <View
          style={{
            width: 64,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.controlTrack as string,
            alignItems: isDark ? 'flex-end' : 'flex-start',
            justifyContent: 'center',
            padding: 3,
          }}
        >
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: colors.bgElevated as string,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <Animated.View style={sunStyle}>
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Circle cx={12} cy={12} r={5} fill={colors.karmaEffort as string} />
                <Path
                  d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"
                  stroke={colors.karmaEffort as string}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              </Svg>
            </Animated.View>
            <Animated.View style={moonStyle}>
              <Svg width={18} height={18} viewBox="0 0 24 24">
                <Path
                  d="M21 14.5A8.5 8.5 0 0110.5 4 7 7 0 1019 18a6.5 6.5 0 002-3.5z"
                  fill={colors.textAccent as string}
                />
              </Svg>
            </Animated.View>
          </View>
        </View>
      </View>
    </PressableScale>
  );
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

function SettingsScroll({
  title,
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: ReactNode;
}) {
  const { colors, layout, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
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
          paddingBottom: 48,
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
            <IconButton icon="chevron-back" accessibilityLabel="Back" onPress={onBack} size={40} variant="glass" />
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Animated.View style={compactTitleStyle}>
                <Text variant="headline" numberOfLines={1}>
                  {title}
                </Text>
              </Animated.View>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </GlassSurface>
      </View>
    </View>
  );
}

export default function Settings() {
  const router = useRouter();
  const { mode, setMode, resolved } = useTheme();
  const {
    loadDemoDataset,
    resetJourney,
    useDemoDataset,
    notificationPrefs,
    setNotificationPref,
    simulateAiModeratorStrike,
    activeWarning,
  } = useApp();
  const { show: showToast } = useToast();
  const [resetOpen, setResetOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);

  const appearanceNote =
    mode === 'system'
      ? `Using ${resolved} appearance to match your device.`
      : mode === 'light'
        ? 'Using light appearance.'
        : 'Using dark appearance.';

  const isDarkResolved = resolved === 'dark';

  const toggleCalmTheme = () => {
    setMode(isDarkResolved ? 'light' : 'dark');
  };

  return (
    <>
      <SettingsScroll title="Settings" onBack={() => router.back()}>
          {activeWarning ? <WarningCard variant="banner" /> : null}
          <ListGroup title="Appearance">
            <GlassCard compact>
              <ThemeSunMoonPill isDark={isDarkResolved} onToggle={toggleCalmTheme} />
              <View style={{ height: 12 }} />
              <SegmentedControl
                options={APPEARANCE}
                value={mode}
                onChange={setMode}
                accessibilityLabel="Appearance"
              />
              <Text variant="footnote" tone="tertiary" style={{ marginTop: 12 }}>
                {appearanceNote}
              </Text>
            </GlassCard>
          </ListGroup>
          <ListGroup title="Notifications" footer="You can change these anytime.">
            <ListRow
              title="Room reminders"
              subtitle="Before rooms you've saved"
              switchValue={notificationPrefs.roomReminders}
              onSwitchChange={(v) => setNotificationPref('roomReminders', v)}
            />
            <ListRow
              title="Practice reminders"
              subtitle="A gentle nudge each day"
              switchValue={notificationPrefs.practiceReminders}
              onSwitchChange={(v) => setNotificationPref('practiceReminders', v)}
            />
            <ListRow
              title="Community activity"
              subtitle="Replies and likes on your posts"
              switchValue={notificationPrefs.communityActivity}
              onSwitchChange={(v) => setNotificationPref('communityActivity', v)}
            />
          </ListGroup>
          <ListGroup title="Support">
            <TactileListRow title="Help & support" leading="help-circle-outline" onPress={() => router.push('/help')} />
            <TactileListRow
              title="Crisis resources"
              leading="heart-circle-outline"
              leadingTone="sos"
              onPress={() => setSosOpen(true)}
            />
          </ListGroup>
          <ListGroup title="About">
            <TactileListRow title="Version" value="1.0.0" trailing="none" />
          </ListGroup>
          <ListGroup title="Sample data" titleAccessory={<Badge label="Demo" size="sm" />}>
            <TactileListRow
              title="Load sample data"
              subtitle="Fills Home and Account with example progress"
              trailing={useDemoDataset ? <Badge label="Loaded" tone="success" size="sm" /> : 'chevron'}
              onPress={() => {
                loadDemoDataset();
                showToast({ title: 'Sample data loaded' });
              }}
            />
            <TactileListRow
              title="Component gallery"
              leading="color-palette-outline"
              onPress={() => router.push('/dev/ui-gallery')}
            />
            <TactileListRow
              title="Reset onboarding"
              leading="refresh-outline"
              destructive
              onPress={() => setResetOpen(true)}
            />
          </ListGroup>
          <ListGroup title="Demo safety" titleAccessory={<Badge label="Demo" size="sm" />}>
            <TactileListRow
              title="Simulate warning on me"
              subtitle="Shows WarningCard for the current user"
              leading="warning-outline"
              onPress={() => {
                simulateAiModeratorStrike('u1');
                showToast({ title: 'Warning applied to you', tone: 'warning' });
              }}
            />
            <TactileListRow
              title="Simulate warning on peer (Sam)"
              subtitle="Adds a strike for Sam Rivera"
              leading="flag-outline"
              onPress={() => {
                simulateAiModeratorStrike('u4');
                showToast({ title: 'Warning applied to Sam', tone: 'neutral' });
              }}
            />
          </ListGroup>
      </SettingsScroll>
      <ConfirmSheet
        visible={resetOpen}
        title="Reset onboarding?"
        message="This clears progress on this device and returns to the welcome screen."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={async () => {
          setResetOpen(false);
          await resetJourney();
          router.replace('/onboarding/splash');
        }}
        onCancel={() => setResetOpen(false)}
      />
      <SosSheet visible={sosOpen} onClose={() => setSosOpen(false)} />
    </>
  );
}