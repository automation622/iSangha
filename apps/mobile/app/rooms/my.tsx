import { StyleSheet, Text } from 'react-native';
import { Screen } from '../../components/Screen';
import { colors } from '@isangha/ui';

export default function MyRooms() {
  return (
    <Screen title="My rooms">
      <Text style={styles.empty}>No rooms created yet — schedule one from Create room.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { fontFamily: 'Barlow_500Medium', color: colors.textSecondary },
});