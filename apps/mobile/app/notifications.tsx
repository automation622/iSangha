import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Chip, ListGroup, ListRow, SectionHeader, Text } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { useApp } from '../lib/AppContext';
import { loadLocal, saveLocal } from '../lib/localStore';

type Extra = { coach: boolean; sos: boolean; practitioner: boolean; donations: boolean; quietHours: boolean; quietFrom: string; quietTo: string };
const DEFAULTS: Extra = { coach: true, sos: true, practitioner: false, donations: false, quietHours: true, quietFrom: '10:00 PM', quietTo: '7:00 AM' };

export default function Notifications() {
  const { notificationPrefs, setNotificationPref } = useApp();
  const [extra, setExtra] = useState<Extra>(DEFAULTS);
  useEffect(() => { loadLocal('notification-extra', DEFAULTS).then(setExtra); }, []);
  const set = (patch: Partial<Extra>) => { const next = { ...extra, ...patch }; setExtra(next); saveLocal('notification-extra', next); };
  return (
    <Screen entrance title="Notifications" back>
      <Text variant="body" tone="secondary">Gentle only. No clout alerts, no streak guilt. SOS can always reach you if you allow it.</Text>
      <ListGroup title="Rooms and practice">
        <ListRow title="Room reminders" subtitle="Before rooms you saved or joined" switchValue={notificationPrefs.roomReminders} onSwitchChange={(v) => setNotificationPref('roomReminders', v)} />
        <ListRow title="Waitlist seat opened" subtitle="When a full room gets a seat for you" switchValue={notificationPrefs.roomReminders} onSwitchChange={(v) => setNotificationPref('roomReminders', v)} />
        <ListRow title="Practice reminders" subtitle="One gentle nudge a day" switchValue={notificationPrefs.practiceReminders} onSwitchChange={(v) => setNotificationPref('practiceReminders', v)} />
        <ListRow title="Coach check-in" subtitle="Daily practice from your AI coach" switchValue={extra.coach} onSwitchChange={(v) => set({ coach: v })} />
      </ListGroup>
      <ListGroup title="Community">
        <ListRow title="Topic replies" subtitle="Replies in your topic feeds" switchValue={notificationPrefs.communityActivity} onSwitchChange={(v) => setNotificationPref('communityActivity', v)} />
        <ListRow title="Practitioner sessions" subtitle="Events and teachings you saved" switchValue={extra.practitioner} onSwitchChange={(v) => set({ practitioner: v })} />
        <ListRow title="Donation receipts" subtitle="Thank-you notes and upkeep receipts" switchValue={extra.donations} onSwitchChange={(v) => set({ donations: v })} />
        <ListRow title="Local SOS nearby" subtitle="Someone near you asked the community for help" switchValue={extra.sos} onSwitchChange={(v) => set({ sos: v })} />
      </ListGroup>
      <ListGroup title="Quiet hours" footer="SOS alerts bypass quiet hours only when Local SOS is on.">
        <ListRow title="Quiet hours" switchValue={extra.quietHours} onSwitchChange={(v) => set({ quietHours: v })} />
      </ListGroup>
      {extra.quietHours ? (
        <View style={{ gap: 12 }}>
          <SectionHeader title="From" first />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['9:00 PM', '10:00 PM', '11:00 PM'].map((t) => <Chip key={t} label={t} selected={extra.quietFrom === t} onPress={() => set({ quietFrom: t })} />)}
          </View>
          <SectionHeader title="Until" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['6:00 AM', '7:00 AM', '8:00 AM'].map((t) => <Chip key={t} label={t} selected={extra.quietTo === t} onPress={() => set({ quietTo: t })} />)}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}
