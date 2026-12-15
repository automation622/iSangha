import { Linking, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Avatar,
  Badge,
  Chip,
  GhostButton,
  GlassCard,
  ListGroup,
  ListRow,
  PrimaryButton,
  SecondaryButton,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ErrorState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { getPractitioner, PRACTITIONER_DISCLAIMER } from '../../lib/practitioners';

export default function PractitionerDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { practitionerReminders, togglePractitionerReminder } = useApp();
  const practitioner = getPractitioner(id);
  const reminderOn = practitioner ? practitionerReminders.has(practitioner.id) : false;

  if (!practitioner) {
    return (
      <Screen title="Practitioner" back header="large">
        <ErrorState
          title="We couldn't find this practitioner"
          body="They may have left the directory or the link is out of date."
          actionLabel="Back to directory"
          onAction={() => router.replace('/practitioners')}
        />
      </Screen>
    );
  }

  const onRemind = () => {
    const next = togglePractitionerReminder(practitioner.id);
    toast.show({
      title: next ? "We'll remind you before their next session" : 'Reminder removed',
      tone: 'neutral',
      duration: 1600,
    });
  };

  const openEvent = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      toast.show({ title: "Couldn't open that link", tone: 'warning' });
    }
  };

  return (
    <Screen title={practitioner.name} header="large" back>
      <GlassCard>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
          <Avatar name={practitioner.name} size="xl" decorative={false} />
          <View style={{ flex: 1, gap: 8 }}>
            <Text variant="title2">{practitioner.name}</Text>
            <Chip label={practitioner.modality} variant="tag" tone="accent" />
          </View>
        </View>
        <Text variant="callout" tone="secondary" style={{ marginTop: 12 }}>
          {practitioner.bio}
        </Text>
      </GlassCard>

      <Text variant="footnote" tone="tertiary">
        {PRACTITIONER_DISCLAIMER}
      </Text>

      <ListGroup title="Upcoming (donation-based)">
        {practitioner.events.map((ev) => (
          <ListRow
            key={ev.id}
            title={ev.title}
            subtitle={`${ev.whenLabel} · Opens practitioner's page`}
            leading="calendar-outline"
            trailing={
              ev.donation ? <Badge label="Donation" tone="karma" size="sm" /> : 'chevron'
            }
            onPress={() => openEvent(ev.externalUrl)}
          />
        ))}
      </ListGroup>

      <View style={{ gap: 8 }}>
        {reminderOn ? (
          <SecondaryButton
            title="Reminder on"
            icon="alarm"
            size="lg"
            fullWidth
            onPress={onRemind}
          />
        ) : (
          <PrimaryButton
            title="Remind me"
            icon="alarm-outline"
            size="lg"
            fullWidth
            onPress={onRemind}
          />
        )}
        <GhostButton title="Back to directory" onPress={() => router.replace('/practitioners')} />
      </View>
    </Screen>
  );
}
