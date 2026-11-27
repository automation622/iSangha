import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, GlassCard, PrimaryButton, Text, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useToast } from '../../components/shell/Toast';

export default function EditProfileScreen() {
  const router = useRouter();
  const { displayName, setDisplayName, bio, setBio } = useApp();
  const { show: showToast } = useToast();
  const [name, setName] = useState(displayName);
  const [about, setAbout] = useState(bio);
  const [nameError, setNameError] = useState<string | undefined>();

  const changed = name.trim() !== displayName || about.trim() !== bio;
  const valid = name.trim().length >= 2;

  const canSave = useMemo(() => changed && valid, [changed, valid]);

  const save = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Please enter at least 2 characters.');
      return;
    }
    setDisplayName(trimmed);
    setBio(about.trim());
    showToast({ title: 'Profile updated' });
    router.back();
  };

  return (
    <Screen
      title="Edit profile"
      back
      keyboardAware
      footer={<PrimaryButton title="Save changes" fullWidth disabled={!canSave} onPress={save} />}
    >
      <View style={{ alignItems: 'center', gap: 8 }}>
        <Avatar name={name || displayName} size="xl" />
        <Text variant="footnote" tone="tertiary">
          Your avatar uses your initials.
        </Text>
      </View>
      <GlassCard>
        <TextField
          label="Display name"
          value={name}
          onChangeText={(t) => {
            setName(t);
            setNameError(undefined);
          }}
          maxLength={40}
          helperText="Shown in rooms and posts."
          error={nameError}
        />
        <TextField
          label="About you"
          optional
          multiline
          maxLength={160}
          showCount
          placeholder="What brings you to iSangha?"
          value={about}
          onChangeText={setAbout}
        />
      </GlassCard>
    </Screen>
  );
}