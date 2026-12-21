import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import {
  Badge,
  GlassCard,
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
import { CollapsingHeader } from '../components/account/CollapsingHeader';
import { SharedAxis, SharedAxisEntrance, type SharedAxisDirection } from '../components/motion/SharedAxis';
import { useApp } from '../lib/AppContext';
import { useTheme, type ThemeMode } from '../lib/theme';
import { useToast } from '../components/shell/Toast';
import { LanguagePicker, WarningStepsCard } from '../components/vision/VisionCards';
import { CinematicHero } from '../components/product/Cinematic';
import { cinematic } from '../lib/cinematic';
import { useI18n } from '../lib/i18n';
import { getFeedbackPrefs, loadFeedbackPrefs, setFeedbackPref } from '../lib/feedback';

const APPEARANCE: { value: ThemeMode; label: string; icon: 'contrast-outline' | 'sunny-outline' | 'moon-outline' | 'partly-sunny-outline' }[] = [
  { value: 'auto', label: 'Dawn/Dusk', icon: 'partly-sunny-outline' },
  { value: 'system', label: 'System', icon: 'contrast-outline' },
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
];

const ROW_PRESS_SCALE = 0.985;
const ICON_MORPH_MS = 260;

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


function ThemePreviewCards({ mode, resolved, onChange }: { mode: ThemeMode; resolved: string; onChange: (m: ThemeMode) => void }) {
  const { colors, radius } = useTheme();
  // Each preview shows its real identity: phase gradient, neutral
  // split, warm ivory/amber, deep navy/gold — never the current theme.
  const previews: { value: ThemeMode; label: string; gradient: [string, string, string]; card: string; ink: string; sub: string }[] = [
    { value: 'auto', label: 'Dawn/Dusk', gradient: ['#F7C98B', '#E88CA0', '#1B1430'], card: 'rgba(255,246,238,0.92)', ink: '#FFFFFF', sub: '#F7C98B' },
    { value: 'system', label: 'System', gradient: ['#F2F2F7', '#AEAEB2', '#1C1C1E'], card: '#FFFFFF', ink: '#FFFFFF', sub: '#D1D1D6' },
    { value: 'light', label: 'Dawn Glass', gradient: ['#FBF3E2', '#F6EFE1', '#EAD9A8'], card: '#FFF9EC', ink: '#2B2118', sub: '#9A6206' },
    { value: 'dark', label: 'Cinematic', gradient: ['#0A1430', '#050914', '#04070F'], card: '#132040', ink: '#FFFFFF', sub: '#F2D492' },
  ];
  return (
    <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12 }}>
      {previews.map((p) => {
        const active = mode === p.value;
        return (
          <PressableScale key={p.value} onPress={() => onChange(p.value)} haptic="selection" scaleTo={0.97} accessibilityRole="radio" accessibilityState={{ selected: active }} accessibilityLabel={`${p.label} theme preview`} style={{ flex: 1, minWidth: 0 }}>
            <View style={{ borderRadius: radius.lg, paddingVertical: 6, paddingHorizontal: 2, overflow: 'hidden', borderWidth: active ? 2 : 1, borderColor: active ? (colors.donationSolid as string) : (colors.separator as string), minHeight: 104 }}>
              <LinearGradient colors={p.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
              <View style={{ height: 34, borderRadius: 10, backgroundColor: p.card, padding: 6, justifyContent: 'center' }}>
                <View style={{ width: '70%', height: 6, borderRadius: 3, backgroundColor: p.value === 'light' ? '#2B2118' : p.value === 'dark' ? '#FFFFFF' : '#33202A' }} />
                <View style={{ width: '45%', height: 5, borderRadius: 3, backgroundColor: p.sub, marginTop: 5 }} />
              </View>
              <View style={{ height: 22, borderRadius: 8, backgroundColor: p.card, marginTop: 6, padding: 5 }}>
                <View style={{ width: '55%', height: 5, borderRadius: 3, backgroundColor: p.sub }} />
              </View>
              <Text variant="caption" align="center" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ marginTop: 7, color: p.ink, fontSize: 11, letterSpacing: 0, fontWeight: active ? '700' : '500' }}>{p.label}</Text>
            </View>
          </PressableScale>
        );
      })}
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
  const { locale: language, setLocale: setLanguage } = useI18n();
  const [feel, setFeel] = useState(getFeedbackPrefs());
  useEffect(() => { void loadFeedbackPrefs().then(setFeel); }, []);

  const appearanceNote =
    mode === 'auto'
      ? `Dawn/dusk auto: ${resolved} now, follows your local time.`
      : mode === 'system'
      ? `Using ${resolved} appearance to match your device.`
      : mode === 'light'
        ? 'Dawn Glass light: warm and clear, easy on tired eyes.'
        : 'Using dark appearance.';

  const isDarkResolved = resolved === 'dark';
  const appearanceOrder: ThemeMode[] = ['auto', 'system', 'light', 'dark'];
  const previousMode = useRef(mode);
  const appearanceDirection: SharedAxisDirection =
    appearanceOrder.indexOf(mode) >= appearanceOrder.indexOf(previousMode.current) ? 1 : -1;
  useEffect(() => { previousMode.current = mode; }, [mode]);

  const toggleCalmTheme = () => {
    setMode(isDarkResolved ? 'light' : 'dark');
  };

  return (
    <>
      <CollapsingHeader
        title="Settings"
        bottomPadding={48}
        headerLeft={
          <IconButton icon="chevron-back" accessibilityLabel="Back" onPress={() => router.back()} size={40} variant="glass" />
        }
      >
          <CinematicHero image={cinematic.community} eyebrow="Free forever · not-for-profit" title="Make it yours" subtitle="Appearance, language, safety and support — calm controls, in your hands" height={224} />
          {activeWarning ? <WarningCard variant="banner" /> : null}
          <SharedAxisEntrance index={0}>
          <ListGroup title="Appearance">
            <GlassCard compact>
              <ThemeSunMoonPill isDark={isDarkResolved} onToggle={toggleCalmTheme} />
              <View style={{ height: 12 }} />
              <ThemePreviewCards mode={mode} resolved={resolved} onChange={setMode} />
              <SegmentedControl
                options={APPEARANCE}
                value={mode}
                onChange={setMode}
                accessibilityLabel="Appearance"
              />
              <View style={{ marginTop: 12, minHeight: 36, justifyContent: 'center' }}>
                <SharedAxis key={mode} axis="x" direction={appearanceDirection} distance={30}>
                  <Text variant="footnote" tone="tertiary">
                    {appearanceNote}
                  </Text>
                </SharedAxis>
              </View>
            </GlassCard>
          </ListGroup>
          </SharedAxisEntrance>
          <SharedAxisEntrance index={1}>
          <ListGroup title="Notifications" footer="Change these anytime. Rest is practice — nothing here will guilt you back.">
            <TactileListRow title="All notification preferences" subtitle="Quiet hours, SOS, coach and more" leading="notifications-outline" onPress={() => router.push('/notifications')} />
            <ListRow
              title="Room reminders"
              subtitle="Before rooms you've saved"
              switchValue={notificationPrefs.roomReminders}
              onSwitchChange={(v) => setNotificationPref('roomReminders', v)}
            />
            <ListRow
              title="Practice reminders"
              subtitle="One gentle invitation a day — skip it freely"
              switchValue={notificationPrefs.practiceReminders}
              onSwitchChange={(v) => setNotificationPref('practiceReminders', v)}
            />
            <ListRow
              title="Community activity"
              subtitle="Replies in your topics — no counts, no clout"
              switchValue={notificationPrefs.communityActivity}
              onSwitchChange={(v) => setNotificationPref('communityActivity', v)}
            />
          </ListGroup>
          </SharedAxisEntrance>
          <SharedAxisEntrance index={2}>
          <ListGroup title="Feel" footer="Haptics and sound for meaningful moments — blooms, breath, rooms, SOS. Ordinary taps stay quiet.">
            <ListRow title="Haptics" subtitle="Soft taps for meaningful moments" leading="pulse-outline" switchValue={feel.haptics} onSwitchChange={(v) => { setFeedbackPref({ haptics: v }); setFeel(getFeedbackPrefs()); }} />
            <ListRow title="Sound" subtitle="Soft pentatonic chimes, never loud" leading="musical-notes-outline" switchValue={feel.sound} onSwitchChange={(v) => { setFeedbackPref({ sound: v }); setFeel(getFeedbackPrefs()); }} />
          </ListGroup>
          </SharedAxisEntrance>
          <LanguagePicker value={language} onChange={setLanguage} index={2} />
          <WarningStepsCard index={2} />
          <SharedAxisEntrance index={2}>
          <ListGroup title="Support">
            <TactileListRow title="Help & support" leading="help-circle-outline" onPress={() => router.push('/help')} />
            {process.env.EXPO_PUBLIC_ADMIN_ENABLED === '1' ? <TactileListRow title="Community admin" subtitle="Moderation and practitioner approvals" leading="shield-outline" onPress={() => router.push('/admin')} /> : null}
            <TactileListRow title="Local community SOS" leading="people-outline" leadingTone="sos" onPress={() => router.push('/sos')} />
            <TactileListRow title="Give if it feels right — free forever" leading="heart-outline" onPress={() => router.push('/donate')} />
            <TactileListRow title="Trust Centre" subtitle="Where support goes, receipts, and who looks after this" leading="shield-checkmark-outline" onPress={() => router.push('/trust')} />
            <TactileListRow
              title="Crisis resources"
              leading="heart-circle-outline"
              leadingTone="sos"
              onPress={() => setSosOpen(true)}
            />
          </ListGroup>
          </SharedAxisEntrance>
          <SharedAxisEntrance index={3}>
          <ListGroup title="About">
            <TactileListRow title="Version" value="1.0.0" trailing="none" />
          </ListGroup>
          </SharedAxisEntrance>
          <SharedAxisEntrance index={4}>
          <ListGroup title="Sample data" titleAccessory={<Badge label="Demo" size="sm" />}>
            <TactileListRow
              title="Load sample data"
              subtitle="Preview only — fills Home and Account with example moments"
              trailing={useDemoDataset ? <Badge label="Loaded" tone="success" size="sm" /> : 'chevron'}
              onPress={() => {
                loadDemoDataset();
                showToast({ title: 'Preview moments loaded — this is example data, not yours' });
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
          </SharedAxisEntrance>
          <SharedAxisEntrance index={5}>
          <ListGroup title="Demo safety" titleAccessory={<Badge label="Demo" size="sm" />}>
            <TactileListRow
              title="Simulate warning on me"
              subtitle="Shows WarningCard for the current user"
              leading="warning-outline"
              onPress={() => {
                simulateAiModeratorStrike('u1');
                showToast({ title: 'Preview warning shown — nothing has happened to your account', tone: 'warning' });
              }}
            />
            <TactileListRow
              title="Simulate warning on peer (Sam)"
              subtitle="Preview only — shows a safety warning for a sample member"
              leading="flag-outline"
              onPress={() => {
                simulateAiModeratorStrike('u4');
                showToast({ title: 'Preview warning shown for Sam — sample data only', tone: 'neutral' });
              }}
            />
          </ListGroup>
          </SharedAxisEntrance>
      </CollapsingHeader>
      <ConfirmSheet
        visible={resetOpen}
        title="Reset onboarding?"
        message="This clears progress saved on this device and returns to the welcome screen. You are welcome to begin again, where you are."
        confirmLabel="Yes, start again"
        cancelLabel="Keep my progress"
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