import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';

export default function SearchRooms() {
  const router = useRouter();
  return (
    <Screen title="Search rooms">
      <TextField label="Search" placeholder="Anxiety, grief, breath..." />
      <PrimaryButton title="View results" onPress={() => router.push('/(tabs)/rooms')} />
    </Screen>
  );
}