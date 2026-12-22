import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  GhostButton,
  GlowOrb,
  GlassSurface,
  IconButton,
  PrimaryButton,
  Text,
  useFrame,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { SosButton } from '../../components/SosButton';
import { WaitingPreview } from '../../components/rooms/WaitingPreview';
import { hostFirstName } from '../../components/rooms/roomHelpers';
import { ErrorState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function WaitingRoom() {
  const { roomId, request } = useLocalSearchParams<{ roomId: string; request?: string }>();
  const router = useRouter();
  const frame = useFrame();
  const { immersive } = useTheme();
  const { getRoom, getUser, displayName, startCall } = useApp();
  const room = getRoom(roomId);

  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const [ready, setReady] = useState(false);

  const isRequest = request === '1';
  const delayMs = isRequest ? 4000 : 2500;

  useEffect(() => {
    const t = setTimeout(() => setReady(true), delayMs);
    return () => clearTimeout(t);
  }, [delayMs]);

  if (!room) {
    return (
      <Screen header="none" background="immersive" scroll={false}>
        <StatusBar style="light" />
        <ErrorState
          title="This room isn't available"
          actionLabel="Back to rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      </Screen>
    );
  }

  const host = hostFirstName(room, getUser);
  const statusTitle = ready
    ? "You're in. Join when you're ready."
    : isRequest
      ? `Asking ${host} to welcome you in…`
      : 'Finding you a seat…';

  const previewW = frame.width - 40;
  const previewMaxH = frame.height * 0.46;

  const footer = (
    <View style={{ flexDirection: 'row', gap: 12, flex: 1 }}>
      <GhostButton testID="room-waiting-leave" title="Leave for now" size="lg" onPress={() => router.back()} />
      <PrimaryButton
        testID="room-waiting-join"
        title={ready ? 'Join when ready' : 'Waiting together'}
        size="lg"
        fullWidth
        disabled={!ready}
        loading={!ready}
        haptic="medium"
        onPress={() => {
          startCall(room.id, false);
          router.replace(
            `/rooms/call?roomId=${room.id}&role=guest&mic=${micOn ? 'on' : 'off'}&cam=${cameraOn ? 'on' : 'off'}`,
          );
        }}
      />
    </View>
  );

  return (
    <Screen header="none" background="immersive" scroll={false} showTabs={false} footer={footer}>
      <StatusBar style="light" />
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 16 }}>
        <IconButton
          icon="close"
          variant="immersive"
          accessibilityLabel="Leave waiting room"
          onPress={() => router.back()}
        />
        <Text variant="headline" numberOfLines={1} style={{ flex: 1, textAlign: 'center', color: immersive.text as string }}>
          {room.title}
        </Text>
        <SosButton variant="immersive" />
      </View>

      <WaitingPreview displayName={displayName} cameraOn={cameraOn} width={previewW} maxHeight={previewMaxH} />

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 20 }}>
        <IconButton
          icon={micOn ? 'mic' : 'mic-off'}
          activeIcon="mic-off"
          active={!micOn}
          variant="immersive"
          size={56}
          accessibilityLabel={micOn ? 'Mic on' : 'Muted'}
          onPress={() => setMicOn((v) => !v)}
        />
        <IconButton
          icon={cameraOn ? 'videocam' : 'videocam-off'}
          activeIcon="videocam"
          active={cameraOn}
          variant="immersive"
          size={56}
          accessibilityLabel={cameraOn ? 'Camera on' : 'Camera off'}
          onPress={() => setCameraOn((v) => !v)}
        />
      </View>

      <GlassSurface level="immersive" radius="lg" padding={16} style={{ marginTop: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <GlowOrb size={40} mode="idle" tone="immersive" />
          <View style={{ flex: 1, gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              {ready ? <Ionicons name="checkmark-circle" size={18} color={immersive.speaking as string} /> : null}
              <Text variant="bodyStrong" style={{ color: immersive.text as string }}>
                {statusTitle}
              </Text>
            </View>
          </View>
        </View>
      </GlassSurface>

      <View style={{ marginTop: 24, gap: 8 }}>
        <Text variant="overline" tone="tertiary" style={{ color: immersive.textSecondary as string }}>
          WHILE YOU WAIT
        </Text>
        <Text variant="callout" style={{ color: immersive.textSecondary as string }}>
          Take three slow breaths. Let your shoulders drop. There is nothing to perform here.
        </Text>
      </View>
    </Screen>
  );
}