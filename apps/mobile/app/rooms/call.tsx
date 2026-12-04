import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { haptic } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CallDock } from '../../components/rooms/CallDock';
import { CallTopBar } from '../../components/rooms/CallTopBar';
import { ParticipantTile } from '../../components/rooms/ParticipantTile';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { ErrorState } from '../../components/ui/EmptyState';
import { formatElapsed } from '../../lib/format';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export default function LiveCallScreen() {
  const params = useLocalSearchParams<{
    roomId?: string;
    role?: string;
    mic?: string;
    cam?: string;
  }>();
  const router = useRouter();
  const { reduceMotion } = useTheme();
  const {
    getRoom,
    getUser,
    displayName,
    sessionParticipants,
    activeCallSessionId,
    activeCallRoom,
    endCall,
  } = useApp();

  const room = getRoom(params.roomId) ?? activeCallRoom;
  const role = params.role === 'host' ? 'host' : 'guest';
  const isHost = role === 'host' || room?.hostId === CURRENT_USER_ID;

  const [micOn, setMicOn] = useState(params.mic !== 'off');
  const [cameraOn, setCameraOn] = useState(params.cam === 'on' || (isHost && params.cam == null));
  const [handRaised, setHandRaised] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speakerIx, setSpeakerIx] = useState(0);

  const baseSeconds = (room?.startedMinutesAgo ?? 0) * 60;

  useEffect(() => {
    const t0 = Date.now();
    const tick = () => setElapsed(baseSeconds + Math.floor((Date.now() - t0) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [baseSeconds]);

  const tiles = useMemo(() => {
    if (!room) return [];
    const host = getUser(room.hostId);
    const others = sessionParticipants
      .filter((id) => id !== room.hostId && id !== CURRENT_USER_ID)
      .map((id) => getUser(id));
    const list = [
      { id: host.id, name: host.name, isHost: true, isYou: host.id === CURRENT_USER_ID },
      ...others.map((u) => ({ id: u.id, name: u.name, isHost: false, isYou: false })),
      { id: CURRENT_USER_ID, name: displayName, isHost: room.hostId === CURRENT_USER_ID, isYou: true },
    ];
    return list.slice(0, 5);
  }, [room, sessionParticipants, getUser, displayName]);

  useEffect(() => {
    if (reduceMotion || tiles.length < 2) return undefined;
    const others = tiles.filter((t) => !t.isYou && !t.isHost);
    if (others.length === 0) return undefined;
    const id = setInterval(() => setSpeakerIx((i) => (i + 1) % others.length), 4000);
    return () => clearInterval(id);
  }, [reduceMotion, tiles]);

  const speakingId = useMemo(() => {
    const others = tiles.filter((t) => !t.isYou);
    if (reduceMotion) return room?.hostId;
    const nonHost = others.filter((t) => !t.isHost);
    const pool = nonHost.length ? nonHost : others;
    return pool[speakerIx % pool.length]?.id;
  }, [tiles, speakerIx, reduceMotion, room?.hostId]);

  const bottomPad = 120;

  if (!room) {
    return (
      <Screen header="none" background="immersive" scroll={false}>
        <StatusBar style="light" />
        <ErrorState
          tone="immersive"
          title="This room has ended"
          actionLabel="Back to rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      </Screen>
    );
  }

  const onLeaveConfirm = () => {
    setLeaveOpen(false);
    endCall();
    haptic('medium');
    router.replace('/karma/feedback');
  };

  return (
    <Screen header="none" background="immersive" scroll={false} showTabs={false} showSos={false}>
      <StatusBar style="light" />
      <CallTopBar
        title={room.title}
        elapsed={formatElapsed(elapsed)}
        participantCount={tiles.length}
        sessionId={activeCallSessionId}
      />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 12,
          paddingHorizontal: 16,
          paddingTop: 72,
          paddingBottom: bottomPad,
          justifyContent: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        {tiles.map((t, index) => {
          const oddLast = tiles.length % 2 === 1 && index === tiles.length - 1;
          return (
            <View
              key={t.id}
              style={{
                width: oddLast ? '100%' : '48%',
                flexGrow: oddLast ? 1 : 0,
                maxWidth: oddLast ? '100%' : '48%',
              }}
            >
              <ParticipantTile
                name={t.name}
                isHost={t.isHost}
                isYou={t.isYou}
                muted={t.isYou ? !micOn : false}
                handRaised={t.isYou ? handRaised : false}
                speaking={t.id === speakingId}
                cameraOn={t.isYou ? cameraOn : false}
              />
            </View>
          );
        })}
      </ScrollView>
      <CallDock
        micOn={micOn}
        cameraOn={cameraOn}
        handRaised={handRaised}
        onMic={() => setMicOn((v) => !v)}
        onCamera={() => setCameraOn((v) => !v)}
        onHand={() => setHandRaised((v) => !v)}
        onLeave={() => setLeaveOpen(true)}
      />
      <ConfirmSheet
        visible={leaveOpen}
        variant="immersive"
        tone="danger"
        title={isHost ? 'End the room for everyone?' : 'Leave this room?'}
        message={
          isHost
            ? "Everyone will be asked to share feedback."
            : "You'll take a moment to reflect on the people you met."
        }
        confirmLabel={isHost ? 'End room' : 'Leave and reflect'}
        cancelLabel="Stay"
        onConfirm={onLeaveConfirm}
        onCancel={() => setLeaveOpen(false)}
      />
    </Screen>
  );
}