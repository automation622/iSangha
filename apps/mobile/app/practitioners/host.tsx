import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Checkbox,
  Chip,
  GhostButton,
  GlassCard,
  PrimaryButton,
  SectionHeader,
  Text,
  TextField,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CinematicHero } from '../../components/product/Cinematic';
import { useToast } from '../../components/shell/Toast';
import { cinematic } from '../../lib/cinematic';
import { DONATION_PRINCIPLE, type PractitionerEventKind } from '../../lib/practitioners';
import { marketplaceApi } from '../../lib/marketplaceApi';

const KINDS: { id: PractitionerEventKind; label: string; hint: string }[] = [
  { id: 'event', label: 'Event', hint: 'A one-time gathering' },
  { id: 'session', label: 'Session', hint: 'A recurring small circle' },
  { id: 'service', label: 'Service', hint: '1-on-1, mutual consent only' },
];

export default function HostOffering() {
  const router = useRouter();
  const toast = useToast();
  const [kind, setKind] = useState<PractitionerEventKind>('session');
  const [title, setTitle] = useState('');
  const [when, setWhen] = useState('');
  const [capacity, setCapacity] = useState('8');
  const [about, setAbout] = useState('');
  const [donationOnly, setDonationOnly] = useState(true);
  const [guidelines, setGuidelines] = useState(false);
  const [published, setPublished] = useState(false);

  const cap = Number.parseInt(capacity, 10);
  const valid =
    title.trim().length >= 4 &&
    when.trim().length >= 3 &&
    Number.isFinite(cap) &&
    cap >= 1 &&
    cap <= 20 &&
    donationOnly &&
    guidelines;

  const publish = async () => {
    if (!valid) return;
    await marketplaceApi.createEvent({ kind, title: title.trim(), whenLabel: when.trim(), capacity: cap, about: about.trim(), donation: true });
    setPublished(true);
    toast.show({ title: 'Your circle is live for the community', tone: 'neutral', duration: 2200 });
  };

  return (
    <Screen entrance title="Host" subtitle="Event, session or service" header="large" back keyboardAware>
      <CinematicHero
        image={cinematic.roomCircle}
        eyebrow="Community hosting"
        title="Hold a small, kind space"
        subtitle={DONATION_PRINCIPLE}
        height={224}
      />

      <SectionHeader title="What are you offering?" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingRight: 20 }}>
        {KINDS.map((k) => (
          <Chip key={k.id} label={k.label} selected={kind === k.id} variant="filter" onPress={() => setKind(k.id)} />
        ))}
      </ScrollView>
      <Text variant="footnote" tone="secondary">
        {KINDS.find((k) => k.id === kind)?.hint}. Rooms stay small so conversation stays genuine.
      </Text>

      <View style={{ gap: 14 }}>
        <TextField label="Title" floatingLabel value={title} onChangeText={setTitle} placeholder="Thursday evening breath circle" />
        <TextField label="When" floatingLabel value={when} onChangeText={setWhen} placeholder="Thu 7pm, your timezone" />
        <TextField
          label="Circle size (max 20)"
          floatingLabel
          value={capacity}
          onChangeText={(v) => setCapacity(v.replace(/[^0-9]/g, '').slice(0, 2))}
          keyboardType="number-pad"
          helperText="Small rooms only — genuine over crowded."
        />
        <TextField
          label="About this space"
          floatingLabel
          value={about}
          onChangeText={setAbout}
          placeholder="Who is it for? What happens? What should people bring?"
          multiline
          minRows={3}
          optional
        />
      </View>

      <GlassCard>
        <Text variant="headline">Donation-based, always</Text>
        <Text variant="callout" tone="secondary" style={{ marginTop: 8 }}>
          No fixed price point. People give what they can — including nothing.
          Around 99% of iSangha offerings run this way.
        </Text>
      </GlassCard>

      <Checkbox
        checked={donationOnly}
        onChange={setDonationOnly}
        label="This offering is donation-based"
        description="Nobody will be turned away for being unable to pay."
      />
      <Checkbox
        checked={guidelines}
        onChange={setGuidelines}
        label="I will hold the community guidelines"
        description="Zero bullying. AI-monitored calls, warning cards, removal after repeated warnings."
      />

      {published ? (
        <View style={{ gap: 8 }}>
          <GlassCard>
            <Text variant="headline">Published ✓</Text>
            <Text variant="callout" tone="secondary" style={{ marginTop: 4 }}>
              “{title.trim()}” · {when.trim()} · up to {cap} people · donation-based.
            </Text>
          </GlassCard>
          <PrimaryButton title="See practitioners & hosts" fullWidth onPress={() => router.replace('/practitioners')} />
          <GhostButton
            title="Host another"
            onPress={() => {
              setPublished(false);
              setTitle('');
              setWhen('');
              setAbout('');
            }}
          />
        </View>
      ) : (
        <PrimaryButton title="Publish offering" fullWidth disabled={!valid} onPress={publish} />
      )}
    </Screen>
  );
}
