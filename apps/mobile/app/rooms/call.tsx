import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { clampRoomCapacity, MAX_ROOM_CAP } from '@isangha/shared';
import { Banner, BottomSheet, haptic, ListGroup, ListRow } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CallDock } from '../../components/rooms/CallDock';
import { CallTopBar } from '../../components/rooms/CallTopBar';
import { ParticipantTile } from '../../components/rooms/ParticipantTile';
import { ReportSheet } from '../../components/safety/ReportSheet';
import { WarningCard } from '../../components/safety/WarningCard';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { useToast } from '../../components/shell/Toast';
import { ErrorState } from '../../components/ui/EmptyState';
import { formatElapsed } from '../../lib/format';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

/** Simulated participant who keeps camera on (Sam Rivera). */
const DEMO_CAMERA_ON_ID = 'u4';

export default function LiveCallScreen() {
  const params = useLocalSearchParams<{
    roomId?: string;
    role?: string;
    mic?: string;
    cam?: string;
  }>();
  const router = useRouter();
  const toast = useToast();
  const { reduceMotion } = useTheme();
  const {
    getRoom,
    getUser,
    displayName,
    sessionParticipants,
    liveCallParticipantIds,
    activeCallSessionId,
    activeCallRoom,
    endCall,
    removeParticipant,
    activeWarning,
    peerSafetyNotice,
    safetyMutedUserIds,
    removedMemberNotice,
    dismissRemovedNotice,
  } = useApp();

  const room = getRoom(params.roomId) ?? activeCallRoom;
  const role = params.role === 'host' ? 'host' : 'guest';
  const isHost = role === 'host' || room?.hostId === CURRENT_USER_ID;

  // Camera OFF by default for everyone (D1) — only on when params.cam === 'on'
  const [micOn, setMicOn] = useState(params.mic !== 'off');
  const [cameraOn, setCameraOn] = useState(params.cam === 'on');
  const [handRaised, setHandRaised] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speakerIx, setSpeakerIx] = useState(0);
  const [forcedCameraOff, setForcedCameraOff] = useState<Record<string, boolean>>({});
  const [menuUserId, setMenuUserId] = useState<string | null>(null);
  const [reportUserId, setReportUserId] = useState<string | null>(null);

  const muteForced =
    activeWarning?.muteUntil != null && activeWarning.muteUntil > Date.now();

  const baseSeconds = (room?.startedMinutesAgo ?? 0) * 60;
  const tileCap = room ? Math.min(MAX_ROOM_CAP, clampRoomCapacity(room.capacity)) : MAX_ROOM_CAP;

  useEffect(() => {
    const t0 = Date.now();
    const tick = () => setElapsed(baseSeconds + Math.floor((Date.now() - t0) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [baseSeconds]);

  useEffect(() => {
    if (muteForced) setMicOn(false);
  }, [muteForced, activeWarning?.muteUntil]);

  const tiles = useMemo(() => {
    if (!room) return [];
    const host = getUser(room.hostId);
    const others = liveCallParticipantIds
      .filter((id) => id !== room.hostId && id !== CURRENT_USER_ID)
      .map((id) => getUser(id));
    const list: Array<{ id: string; name: string; isHost: boolean; isYou: boolean }> = [
      {
        id: host.id,
        name: host.id === CURRENT_USER_ID ? displayName : host.name,
        isHost: true,
        isYou: host.id === CURRENT_USER_ID,
      },
      ...others.map((u) => ({ id: u.id, name: u.name, isHost: false, isYou: false })),
    ];
    if (room.hostId !== CURRENT_USER_ID) {
      list.push({
        id: CURRENT_USER_ID,
        name: displayName,
        isHost: false,
        isYou: true,
      });
    }
    return list.slice(0, tileCap);
  }, [room, liveCallParticipantIds, getUser, displayName, tileCap]);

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

  const tileCameraOn = (id: string, isYou: boolean) => {
    if (forcedCameraOff[id]) return false;
    if (isYou) return cameraOn;
    if (id === DEMO_CAMERA_ON_ID) return true;
    return false;
  };

  const menuUser = menuUserId ? getUser(menuUserId) : null;
  const reportUser = reportUserId ? getUser(reportUserId) : null;
  const bottomPad = 120;
  const hostMenu = isHost && menuUserId != null && menuUserId !== CURRENT_USER_ID;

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

  const openParticipantMenu = (userId: string) => {
    if (userId === CURRENT_USER_ID) return;
    setMenuUserId(userId);
  };

  const openReport = (userId: string) => {
    setMenuUserId(null);
    setReportUserId(userId);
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
      {activeWarning ? (
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            top: 88,
            left: 16,
            right: 16,
            zIndex: 6,
          }}
        >
          <WarningCard />
        </View>
      ) : null}
      {peerSafetyNotice && !activeWarning ? (
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            top: 88,
            left: 16,
            right: 16,
            zIndex: 6,
          }}
          accessibilityLiveRegion="polite"
        >
          <Banner
            tone={
              peerSafetyNotice.level >= 3
                ? 'danger'
                : peerSafetyNotice.level === 2
                  ? 'warning'
                  : 'info'
            }
            title={
              peerSafetyNotice.level >= 3
                ? `${peerSafetyNotice.name} was removed`
                : `${peerSafetyNotice.name} — warning ${peerSafetyNotice.level} of 3`
            }
            message={
              peerSafetyNotice.level === 1
                ? 'Safety listening flagged something that may make the circle less safe.'
                : peerSafetyNotice.level === 2
                  ? 'Their mic is muted for this room. This is warning 2 of 3.'
                  : 'Three warnings — they left the room. Guidelines keep everyone safer.'
            }
          />
        </View>
      ) : null}
      {/* Peer level-3 banner already says they were removed — never stack a second notice. */}
      {removedMemberNotice && !(peerSafetyNotice && peerSafetyNotice.level >= 3) ? (
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            top: activeWarning || peerSafetyNotice ? 220 : 88,
            left: 16,
            right: 16,
            zIndex: 5,
          }}
        >
          <Banner
            tone="warning"
            title={removedMemberNotice}
            onDismiss={dismissRemovedNotice}
          />
        </View>
      ) : null}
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
          const canAct = !t.isYou;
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
                muted={
                  t.isYou
                    ? !micOn
                    : safetyMutedUserIds.includes(t.id) ||
                      (peerSafetyNotice?.userId === t.id && peerSafetyNotice.muted)
                }
                handRaised={t.isYou ? handRaised : false}
                speaking={
                  safetyMutedUserIds.includes(t.id) || peerSafetyNotice?.userId === t.id
                    ? false
                    : t.id === speakingId
                }
                cameraOn={tileCameraOn(t.id, t.isYou)}
                showHostMenu={canAct}
                onLongPress={canAct ? () => openParticipantMenu(t.id) : undefined}
                onMenuPress={canAct ? () => openParticipantMenu(t.id) : undefined}
              />
            </View>
          );
        })}
      </ScrollView>
      <CallDock
        micOn={micOn}
        cameraOn={cameraOn}
        handRaised={handRaised}
        onMic={() => {
          if (muteForced) {
            toast.show({ title: 'Mic muted by safety warning', tone: 'warning' });
            return;
          }
          setMicOn((v) => !v);
        }}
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
            ? 'Everyone will be asked to share feedback.'
            : "You'll take a moment to reflect on the people you met."
        }
        confirmLabel={isHost ? 'End room' : 'Leave and reflect'}
        cancelLabel="Stay"
        onConfirm={onLeaveConfirm}
        onCancel={() => setLeaveOpen(false)}
      />
      <BottomSheet
        visible={menuUserId != null}
        onClose={() => setMenuUserId(null)}
        title={menuUser ? menuUser.name : 'Participant'}
        variant="immersive"
      >
        <ListGroup>
          {hostMenu ? (
            <>
              <ListRow
                title="Mute"
                leading="mic-off-outline"
                onPress={() => {
                  toast.show({ title: `${menuUser?.name ?? 'Participant'} muted`, tone: 'neutral' });
                  setMenuUserId(null);
                }}
              />
              <ListRow
                title="Turn off camera"
                leading="videocam-off-outline"
                onPress={() => {
                  if (menuUserId) {
                    setForcedCameraOff((prev) => ({ ...prev, [menuUserId]: true }));
                  }
                  toast.show({ title: 'Camera turned off', tone: 'neutral' });
                  setMenuUserId(null);
                }}
              />
              <ListRow
                title="Remove"
                leading="person-remove-outline"
                onPress={() => {
                  if (menuUserId) removeParticipant(menuUserId);
                  toast.show({ title: 'Removed from room', tone: 'neutral' });
                  setMenuUserId(null);
                }}
              />
            </>
          ) : null}
          <ListRow
            title="Report"
            leading="flag-outline"
            onPress={() => {
              if (menuUserId) openReport(menuUserId);
            }}
          />
        </ListGroup>
      </BottomSheet>
      <ReportSheet
        visible={reportUserId != null}
        onClose={() => setReportUserId(null)}
        subjectId={reportUserId ?? ''}
        subjectName={reportUser?.name}
        sessionId={activeCallSessionId}
        variant="immersive"
      />
    </Screen>
  );
}
