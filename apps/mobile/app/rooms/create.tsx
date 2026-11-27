import { useState } from 'react';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function CreateRoom() {
  const router = useRouter();
  const { addMockRoom } = useApp();
  const [title, setTitle] = useState('Evening calm circle');
  const [when, setWhen] = useState('Tomorrow 8:00 PM');

  return (
    <Screen title="Create / schedule room">
      <TextField label="Title" placeholder="Evening calm circle" value={title} onChangeText={setTitle} />
      <TextField label="Schedule" placeholder="Tomorrow 8:00 PM" value={when} onChangeText={setWhen} />
      <PrimaryButton
        title="Schedule room"
        onPress={() => {
          addMockRoom({
            title,
            category: 'Stress',
            isLive: false,
            isLocked: false,
            hostId: 'u1',
            scheduledAt: when,
          });
          router.replace('/rooms/my');
        }}
      />
    </Screen>
  );
}