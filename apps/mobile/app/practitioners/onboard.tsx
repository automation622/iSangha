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
import { DONATION_PRINCIPLE } from '../../lib/practitioners';

const MODALITIES = ['Breathwork', 'Yoga', 'Meditation', 'Ayurveda', 'Sound', 'Mindfulness', 'Acupuncture', 'Massage', 'Herbalism', 'Other'];

import { marketplaceApi } from '../../lib/marketplaceApi';

export default function PractitionerOnboard() {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState('');
  const [modality, setModality] = useState('Breathwork');
  const [languages, setLanguages] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [donation, setDonation] = useState(true);
  const [noDiagnosis, setNoDiagnosis] = useState(false);
  const [guidelines, setGuidelines] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const valid =
    name.trim().length >= 2 &&
    languages.trim().length >= 2 &&
    bio.trim().length >= 20 &&
    donation &&
    noDiagnosis &&
    guidelines;

  const submit = async () => {
    if (!valid) return;
    await marketplaceApi.onboardPractitioner({ name: name.trim(), modality, languages: languages.split(',').map((s) => s.trim()).filter(Boolean), locationLabel: location.trim(), bio: bio.trim(), donation: true });
    setSubmitted(true);
    toast.show({ title: 'Welcome, and thank you — your page is in gentle review', tone: 'neutral', duration: 2400 });
  };

  return (
    <Screen entrance title="Join as practitioner" subtitle="Share care, not clout" header="large" back keyboardAware>
      <CinematicHero
        image={cinematic.ayurveda}
        eyebrow="Practitioner onboarding"
        title="Teach, host, guide — freely"
        subtitle="Share teachings, host donation-based circles, and receive a member's summary only when they choose to share it."
        height={288}
      />

      <View style={{ gap: 14 }}>
        <TextField label="Your name" floatingLabel value={name} onChangeText={setName} placeholder="Priya Nair" />
        <View style={{ gap: 8 }}>
          <Text variant="footnote" tone="secondary">Modality</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row', gap: 8, paddingRight: 20 }}>
            {MODALITIES.map((m) => (
              <Chip key={m} label={m} selected={modality === m} variant="filter" onPress={() => setModality(m)} />
            ))}
          </ScrollView>
        </View>
        <TextField label="Languages you offer" floatingLabel value={languages} onChangeText={setLanguages} placeholder="English, Hindi" helperText="Every language is welcome here." />
        <TextField label="Where are you based?" floatingLabel value={location} onChangeText={setLocation} placeholder="Bengaluru · online worldwide" optional />
        <TextField
          label="About your practice"
          floatingLabel
          value={bio}
          onChangeText={setBio}
          placeholder="Who do you sit with, and how do you hold space? Warm and honest is perfect."
          multiline
          minRows={3}
          helperText={bio.trim().length < 20 ? 'A few sentences help people feel safe choosing your circle.' : undefined}
        />
        <TextField
          label="First teaching video title"
          floatingLabel
          value={videoTitle}
          onChangeText={setVideoTitle}
          placeholder="Why the exhale calms the nervous system"
          optional
          helperText="Teachings are free for everyone, always."
        />
      </View>

      <SectionHeader title="The iSangha way" />
      <GlassCard>
        <Text variant="callout" tone="secondary">
          {DONATION_PRINCIPLE} No following, no follower counts, no swiping.
          People meet in small rooms first; 1-on-1 opens only when both sides agree.
        </Text>
      </GlassCard>

      <Checkbox checked={donation} onChange={setDonation} label="My sessions are donation-based" description="Nobody is turned away for giving nothing." />
      <Checkbox checked={noDiagnosis} onChange={setNoDiagnosis} label="I offer guidance, not diagnosis" description="Alternative medicine education and support — not medical advice." />
      <Checkbox checked={guidelines} onChange={setGuidelines} label="I accept AI-monitored safety" description="Zero bullying. Calls are AI-monitored for safety; repeated harm means leaving." />

      {submitted ? (
        <View style={{ gap: 8 }}>
          <GlassCard>
            <Text variant="headline">Received with thanks ✓</Text>
            <Text variant="callout" tone="secondary" style={{ marginTop: 4 }}>
              {name.trim()} · {modality} · {languages.trim()}. A gentle review comes next; after
              that, your page, teachings and circles can be shared with the sangha.
            </Text>
          </GlassCard>
          <PrimaryButton title="Host your first session" fullWidth onPress={() => router.replace('/practitioners/host')} />
          <GhostButton title="Browse practitioners" onPress={() => router.replace('/practitioners')} />
        </View>
      ) : (
        <PrimaryButton title="Share for gentle review" fullWidth disabled={!valid} onPress={submit} />
      )}
    </Screen>
  );
}
