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
    toast.show({ title: 'Thank you for holding space — your circle is shared with the community', tone: 'neutral', duration: 2200 });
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
          helperText="Small circles only, so everyone can be heard."
        />
        <TextField
          label="About this space"
          floatingLabel
          value={about}
          onChangeText={setAbout}
          placeholder="Who is this for? What happens here? Anything gentle to bring?"
          multiline
          minRows={3}
          optional
        />
      </View>

      <GlassCard>
        <Text variant="headline">Donation-based, always — gratitude, never a price</Text>
        <Text variant="callout" tone="secondary" style={{ marginTop: 8 }}>
          There is no fixed price. People give what feels right afterwards — including
          nothing — and hosts never see who gave what. Everyone who comes belongs here.
        </Text>
      </GlassCard>

      <Checkbox
        checked={donationOnly}
        onChange={setDonationOnly}
        label="This offering is donation-based"
        description="Nobody is turned away for giving nothing."
      />
      <Checkbox
        checked={guidelines}
        onChange={setGuidelines}
        label="I will hold the community guidelines"
        description="Zero bullying. Calls are AI-monitored for safety; repeated harm means leaving, so the circle stays safe for everyone."
      />

      {published ? (
        <View style={{ gap: 8 }}>
          <GlassCard>
            <Text variant="headline">Shared with the sangha ✓</Text>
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
        <PrimaryButton title="Share this circle" fullWidth disabled={!valid} onPress={publish} />
      )}
    </Screen>
  );
}
