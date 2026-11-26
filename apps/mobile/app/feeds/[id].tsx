import { StyleSheet, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { TextField, PrimaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function FeedComments() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = useApp().feeds.find((f) => f.id === id);
  return (
    <Screen title="Comments">
      <Text style={styles.preview}>{post?.body}</Text>
      <TextField label="Write a comment" placeholder="Thoughtful, supportive..." multiline />
      <PrimaryButton title="Post comment" onPress={() => {}} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: { fontFamily: 'Barlow_400Regular' },
});