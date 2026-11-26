import { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { aiService } from '../../lib/aiClient';
import { useTheme } from '../../lib/theme';

export default function CreateRoom() {
  const router = useRouter();
  const { colors, spacing } = useTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduleHint, setScheduleHint] = useState<string | null>(null);

  const suggest = async () => {
    const topic = title || description;
    const res = await aiService.roomSuggest(topic);
    setTitle(res.title);
    setDescription(res.description);
    setScheduleHint(aiService.scheduleSuggestion());
  };

  return (
    <Screen title="Create / schedule room">
      <TextField label="Title" placeholder="Evening calm circle" value={title} onChangeText={setTitle} />
      <TextField label="Description" placeholder="What to expect..." value={description} onChangeText={setDescription} multiline />
      <TextField label="Schedule" placeholder="Tomorrow 8:00 PM" />
      {scheduleHint ? (
        <Text
          style={{
            fontFamily: 'Barlow_400Regular',
            color: colors.textSecondary,
            marginBottom: spacing.sm,
          }}
        >
          {scheduleHint}
        </Text>
      ) : null}
      <PrimaryButton title="AI suggest title & time" onPress={() => void suggest()} />
      <PrimaryButton title="Schedule room" onPress={() => router.replace('/rooms/my')} />
    </Screen>
  );
}