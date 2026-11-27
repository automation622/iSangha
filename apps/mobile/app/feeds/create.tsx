import { useState } from 'react';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function CreateFeed() {
  const router = useRouter();
  const { addMockFeedPost } = useApp();
  const [body, setBody] = useState('');

  return (
    <Screen title="New feed post">
      <TextField
        label="Text"
        placeholder="Share a reflection..."
        multiline
        value={body}
        onChangeText={setBody}
        style={{ minHeight: 120, textAlignVertical: 'top' }}
      />
      <PrimaryButton
        title="Publish"
        disabled={body.trim().length < 3}
        onPress={() => {
          addMockFeedPost(body.trim());
          router.back();
        }}
      />
    </Screen>
  );
}