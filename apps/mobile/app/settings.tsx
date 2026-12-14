import { useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Badge,
  GlassCard,
  ListGroup,
  ListRow,
  SegmentedControl,
  Text,
} from '@isangha/ui';
import { Screen } from '../components/Screen';
import { WarningCard } from '../components/safety/WarningCard';
import { ConfirmSheet } from '../components/shell/ConfirmSheet';
import { SosSheet } from '../components/SosSheet';
import { useApp } from '../lib/AppContext';
import { useTheme, type ThemeMode } from '../lib/theme';
import { useToast } from '../components/shell/Toast';

const APPEARANCE: { value: ThemeMode; label: string; icon: 'contrast-outline' | 'sunny-outline' | 'moon-outline' }[] = [
  { value: 'system', label: 'System', icon: 'contrast-outline' },
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
];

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

  return (
    <>
      <Screen title="Settings" back>
        {activeWarning ? <WarningCard variant="banner" /> : null}
        <ListGroup title="Appearance">
          <GlassCard compact>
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
        <ListGroup
          title="Notifications"
          footer="You can change these anytime."
        >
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
          <ListRow title="Help & support" leading="help-circle-outline" onPress={() => router.push('/help')} />
          <ListRow
            title="Crisis resources"
            leading="heart-circle-outline"
            leadingTone="sos"
            onPress={() => setSosOpen(true)}
          />
        </ListGroup>
        <ListGroup title="About">
          <ListRow title="Version" value="1.0.0" trailing="none" />
        </ListGroup>
        <ListGroup
          title="Sample data"
          titleAccessory={<Badge label="Demo" size="sm" />}
        >
          <ListRow
            title="Load sample data"
            subtitle="Fills Home and Account with example progress"
            trailing={useDemoDataset ? <Badge label="Loaded" tone="success" size="sm" /> : 'chevron'}
            onPress={() => {
              loadDemoDataset();
              showToast({ title: 'Sample data loaded' });
            }}
          />
          <ListRow
            title="Component gallery"
            leading="color-palette-outline"
            onPress={() => router.push('/dev/ui-gallery')}
          />
          <ListRow
            title="Reset onboarding"
            leading="refresh-outline"
            destructive
            onPress={() => setResetOpen(true)}
          />
        </ListGroup>
        <ListGroup title="Demo safety" titleAccessory={<Badge label="Demo" size="sm" />}>
          <ListRow
            title="Simulate warning on me"
            subtitle="Shows WarningCard for the current user"
            leading="warning-outline"
            onPress={() => {
              simulateAiModeratorStrike('u1');
              showToast({ title: 'Warning applied to you', tone: 'warning' });
            }}
          />
          <ListRow
            title="Simulate warning on peer (Sam)"
            subtitle="Adds a strike for Sam Rivera"
            leading="flag-outline"
            onPress={() => {
              simulateAiModeratorStrike('u4');
              showToast({ title: 'Warning applied to Sam', tone: 'neutral' });
            }}
          />
        </ListGroup>
      </Screen>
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