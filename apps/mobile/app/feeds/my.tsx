import { StyleSheet, Text } from 'react-native';
import { colors } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';

export default function MyFeeds() {
  const { displayName, savedPosts, feeds } = useApp();
  return (
    <Screen title="My feeds">
      <Text style={styles.text}>Posts by {displayName} and {savedPosts.size} saved items.</Text>
      {feeds
        .filter((f) => f.author === displayName)
        .map((f) => (
          <Text key={f.id} style={styles.item}>
            • {f.body}
          </Text>
        ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: 'Barlow_500Medium', color: colors.textSecondary },
  item: { fontFamily: 'Barlow_400Regular', color: colors.textPrimary, marginTop: 8 },
});