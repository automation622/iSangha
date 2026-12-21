import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Chip, GlassCard, ListGroup, ListRow, PrimaryButton, SectionHeader, Text, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useToast } from '../../components/shell/Toast';
import { loadLocal, saveLocal } from '../../lib/localStore';
import { APP_LANGUAGES } from '../../lib/vision';

type Extra = { location: string; languages: string[]; journey: string[]; showLocation: boolean; openToLocal: boolean };
const DEFAULTS: Extra = { location: '', languages: ['English'], journey: [], showLocation: false, openToLocal: true };
const JOURNEY = ['Anxiety', 'Grief', 'Burnout', 'Loneliness', 'Recovery', 'New parent', 'Caregiver', 'Student'];

export default function EditProfileScreen() {
  const router = useRouter();
  const { displayName, setDisplayName, bio, setBio } = useApp();
  const { show: showToast } = useToast();
  const [name, setName] = useState(displayName);
  const [about, setAbout] = useState(bio);
  const [extra, setExtra] = useState<Extra>(DEFAULTS);
  const [nameError, setNameError] = useState<string | undefined>();
  useEffect(() => { loadLocal('profile-extra', DEFAULTS).then(setExtra); }, []);
  const changed = name.trim() !== displayName || about.trim() !== bio;
  const canSave = useMemo(() => name.trim().length >= 2, [name]);
  const toggle = (key: 'languages' | 'journey', value: string) =>
    setExtra((p) => ({ ...p, [key]: p[key].includes(value) ? p[key].filter((x) => x !== value) : [...p[key], value] }));
  const save = () => {
    if (name.trim().length < 2) { setNameError('Please enter at least 2 characters.'); return; }
    setDisplayName(name.trim()); setBio(about.trim()); saveLocal('profile-extra', extra);
    showToast({ title: 'Profile updated' }); router.back();
  };
  return (
    <Screen entrance title="Edit profile" back keyboardAware footer={<PrimaryButton title="Save changes" fullWidth disabled={!canSave} onPress={save} />}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Avatar name={name || displayName} size="xl" />
        <Text variant="footnote" tone="tertiary">Your avatar uses your initials. No follower counts, ever.</Text>
      </View>
      <GlassCard>
        <TextField label="Display name" value={name} onChangeText={(t) => { setName(t); setNameError(undefined); }} maxLength={40} helperText="Shown in rooms and posts." error={nameError} />
        <TextField label="About you" optional multiline maxLength={160} showCount placeholder="What brings you to iSangha?" value={about} onChangeText={setAbout} />
        <TextField label="City or area" optional value={extra.location} onChangeText={(t) => setExtra({ ...extra, location: t })} placeholder="e.g. Guwahati" helperText="Coarse area only, for local rooms and SOS." />
      </GlassCard>
      <SectionHeader title="Languages you speak" first />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {APP_LANGUAGES.map((l) => <Chip key={l.code} label={l.label} variant="choice" role="checkbox" selected={extra.languages.includes(l.label)} onPress={() => toggle('languages', l.label)} />)}
      </View>
      <SectionHeader title="Your journey" />
      <Text variant="footnote" tone="secondary">Soul Sync uses this to match small rooms. Never shown as a label unless you share it.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {JOURNEY.map((j) => <Chip key={j} label={j} variant="choice" role="checkbox" selected={extra.journey.includes(j)} onPress={() => toggle('journey', j)} />)}
      </View>
      <ListGroup title="Privacy">
        <ListRow title="Show my area" subtitle="City-level only, never exact location" switchValue={extra.showLocation} onSwitchChange={(v) => setExtra({ ...extra, showLocation: v })} />
        <ListRow title="Open to local rooms" subtitle="Match me with people near me" switchValue={extra.openToLocal} onSwitchChange={(v) => setExtra({ ...extra, openToLocal: v })} />
        <ListRow title="1-on-1" subtitle="Locked until a room, then both must open it" trailing="none" />
      </ListGroup>
      {changed ? <Text variant="footnote" tone="secondary">Unsaved name or bio changes.</Text> : null}
    </Screen>
  );
}
