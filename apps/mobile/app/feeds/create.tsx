import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';

export default function CreateFeed() {
  const router = useRouter();
  return (
    <Screen title="New feed post">
      <TextField label="Text" placeholder="Share a reflection..." multiline />
      <PrimaryButton title="Publish" onPress={() => router.back()} />
    </Screen>
  );
}