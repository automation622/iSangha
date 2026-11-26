import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';

export default function CreateRoom() {
  const router = useRouter();
  return (
    <Screen title="Create / schedule room">
      <TextField label="Title" placeholder="Evening calm circle" />
      <TextField label="Schedule" placeholder="Tomorrow 8:00 PM" />
      <PrimaryButton title="Schedule room" onPress={() => router.replace('/rooms/my')} />
    </Screen>
  );
}