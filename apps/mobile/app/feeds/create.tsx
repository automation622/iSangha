import { useState } from 'react';
import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField, colors } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { aiService } from '../../lib/aiClient';
import { guardUserText } from '../../lib/guardedText';

export default function CreateFeed() {
  const router = useRouter();
  const { publishFeed, openSos } = useApp();
  const [text, setText] = useState('');
  const [held, setHeld] = useState(false);

  const onSuggest = async () => {
    const suggestion = await aiService.feedComposeSuggest(text || 'gratitude');
    setText(suggestion);
  };

  const onPublish = () => {
    guardUserText(text, openSos);
    const res = publishFeed(text);
    if (res.held) setHeld(true);
    else if (res.ok) router.back();
  };

  return (
    <Screen title="New feed post">
      <TextField label="Text" placeholder="Share a reflection..." multiline value={text} onChangeText={setText} />
      {held ? (
        <Text style={{ color: colors.error, fontFamily: 'Barlow_600SemiBold' }}>
          Post held for review — please rephrase with care.
        </Text>
      ) : null}
      <PrimaryButton title="AI suggest" onPress={() => void onSuggest()} />
      <PrimaryButton title="Publish" onPress={onPublish} />
    </Screen>
  );
}