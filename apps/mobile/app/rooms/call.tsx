import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PrimaryButton, SecondaryButton, colors, spacing } from '@isangha/ui';
import { seedUsers } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';

export default function MockCallScreen() {
  const { role } = useLocalSearchParams<{ roomId: string; role: string }>();
  const router = useRouter();
  const { endCall } = useApp();
  const [mic, setMic] = useState(true);
  const [video, setVideo] = useState(role === 'host');
  const [joined, setJoined] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setJoined(true), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View entering={FadeIn.duration(320)} exiting={FadeOut} style={styles.root}>
      <Text style={styles.badge}>{role === 'host' ? 'HOST' : 'GUEST'} · LiveKit mock</Text>
      <View style={styles.grid}>
        {seedUsers.slice(0, 3).map((u, i) => (
          <Animated.View
            key={u.id}
            entering={joined ? ZoomIn.delay(i * 80).springify() : undefined}
            style={styles.tile}
          >
            <Text style={styles.name}>{u.name}</Text>
          </Animated.View>
        ))}
      </View>
      <View style={styles.controls}>
        <SecondaryButton title={mic ? 'Mute' : 'Unmute'} onPress={() => setMic(!mic)} />
        <SecondaryButton title={video ? 'Stop video' : 'Start video'} onPress={() => setVideo(!video)} />
        <PrimaryButton
          title="Leave & rate"
          onPress={() => {
            endCall();
            router.replace('/karma/feedback');
          }}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.callBackground, padding: spacing.md, gap: spacing.md },
  badge: { color: colors.textOnPrimary, fontFamily: 'Barlow_600SemiBold', marginTop: spacing.xl },
  grid: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '47%',
    minHeight: 120,
    backgroundColor: '#2a3344',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { color: colors.textOnPrimary, fontFamily: 'Barlow_500Medium' },
  controls: { gap: spacing.sm, paddingBottom: spacing.lg },
});