import { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function EditProfileScreen() {
  const router = useRouter();
  const { displayName, setDisplayName } = useApp();
  const [name, setName] = useState(displayName);
  const { colors, fontSize, spacing } = useTheme();

  return (
    <Screen title="Edit profile" showSos={false}>
      <TextField label="Display name" value={name} onChangeText={setName} />
      <TextField label="Bio (mock)" placeholder="What brings you to iSangha?" />
      <PrimaryButton
        title="Save"
        onPress={() => {
          setDisplayName(name.trim() || displayName);
          router.back();
        }}
        style={{ marginTop: spacing.md }}
      />
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.bodySmall }}>
        Profile changes stay on this device until the API is connected.
      </Text>
    </Screen>
  );
}