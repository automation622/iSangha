import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { clampRoomCapacity, MAX_ROOM_CAP } from '@isangha/shared';
import { Banner, BottomSheet, haptic, ListGroup, ListRow, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CallChatPanel } from '../../components/rooms/CallChatPanel';
import { CallDock } from '../../components/rooms/CallDock';
import { CallTopBar } from '../../components/rooms/CallTopBar';
import { LiveCaptions } from '../../components/rooms/LiveCaptions';
import { ParticipantTile } from '../../components/rooms/ParticipantTile';
import { ReportSheet } from '../../components/safety/ReportSheet';
import { WarningCard } from '../../components/safety/WarningCard';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { useToast } from '../../components/shell/Toast';
import { ErrorState } from '../../components/ui/EmptyState';
import { formatElapsed } from '../../lib/format';
import { feedback } from '../../lib/feedback';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import {
  createLiveRoomSession,
  LIVE_REACTIONS,
  type LiveChatMessage,
  type LiveConnectionState,
  type LiveMode,
  type LiveReaction,
  type LiveRoomSession,
} from '../../lib/liveRoom';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';
import Animated from 'react-native-reanimated';
import { layoutTransition } from '../../lib/motion';

/** Simulated participant who keeps camera on (Diego Alvarez). */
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
    fireDemoWarning,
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
  const [speakerOn, setSpeakerOn] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<LiveChatMessage[]>([]);
  const [unreadChat, setUnreadChat] = useState(0);
  const [reactions, setReactions] = useState<LiveReaction[]>([]);
  const [connectionState, setConnectionState] = useState<LiveConnectionState>('idle');
  const [liveMode, setLiveMode] = useState<LiveMode>('demo');
  const sessionRef = useRef<LiveRoomSession | null>(null);
  const chatOpenRef = useRef(false);
  const [menuUserId, setMenuUserId] = useState<string | null>(null);
  const [reportUserId, setReportUserId] = useState<string | null>(null);

  const muteForced =
    activeWarning?.muteUntil != null && activeWarning.muteUntil > Date.now();

  const baseSeconds = (room?.startedMinutesAgo ?? 0) * 60;
  const tileCap = room ? Math.min(MAX_ROOM_CAP, clampRoomCapacity(room.capacity)) : MAX_ROOM_CAP;

  const animActive = useAnimationActive();
  const callStartRef = useRef<number | null>(null);
  useEffect(() => {
    if (!animActive) return undefined;
    if (callStartRef.current == null) callStartRef.current = Date.now();
    const t0 = callStartRef.current;
    const tick = () => setElapsed(baseSeconds + Math.floor((Date.now() - t0) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [animActive, baseSeconds]);

  useEffect(() => {
    if (muteForced) setMicOn(false);
  }, [muteForced, activeWarning?.muteUntil]);

  // LiveKit seam: real session when configured, demo session otherwise.
  // Join on mount, leave on unmount — the screen never dead-ends.
  useEffect(() => {
    if (!room) return undefined;
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    void (async () => {
      const session = await createLiveRoomSession({
        roomId: room.id,
        identity: CURRENT_USER_ID,
        displayName,
        micOn: params.mic !== 'off',
        cameraOn: params.cam === 'on',
      });
      if (cancelled) {
        void session.leave();
        return;
      }
      sessionRef.current = session;
      setLiveMode(session.mode);
      unsubscribe = session.onEvent((event) => {
        if (event.type === 'state') setConnectionState(event.state);
        if (event.type === 'chat') {
          setChatMessages((prev) => [...prev.slice(-99), event.message]);
          if (!chatOpenRef.current && event.message.authorId !== CURRENT_USER_ID) {
            setUnreadChat((n) => n + 1);
          }
        }
        if (event.type === 'reaction') {
          setReactions((prev) => [...prev.slice(-11), event.reaction]);
          setTimeout(
            () => setReactions((prev) => prev.filter((r) => r.id !== event.reaction.id)),
            3200,
          );
        }
        if (event.type === 'moderation') {
          fireDemoWarning(event.level, CURRENT_USER_ID);
          if (event.level >= 3) {
            feedback('warning');
            toast.show({ title: 'Left after three safety warnings', tone: 'warning' });
          }
        }
      });
      await session.join();
      if (!cancelled) feedback('joinRoom');
    })();
    return () => {
      cancelled = true;
      unsubscribe?.();
      void sessionRef.current?.leave();
      sessionRef.current = null;
    };
    // Join once per room; displayName/params are join-time identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.id]);

  useEffect(() => {
    chatOpenRef.current = chatOpen;
    if (chatOpen) setUnreadChat(0);
  }, [chatOpen]);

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
    if (reduceMotion || !animActive || tiles.length < 2) return undefined;
    const others = tiles.filter((t) => !t.isYou && !t.isHost);
    if (others.length === 0) return undefined;
    const id = setInterval(() => setSpeakerIx((i) => (i + 1) % others.length), 4000);
    return () => clearInterval(id);
  }, [animActive, reduceMotion, tiles]);

  const speakingId = useMemo(() => {
    const others = tiles.filter((t) => !t.isYou);
    if (reduceMotion) return room?.hostId;
    const nonHost = others.filter((t) => !t.isHost);
    const pool = nonHost.length ? nonHost : others;
    return pool[speakerIx % pool.length]?.id;
  }, [tiles, speakerIx, reduceMotion, room?.hostId]);

  // Big tile first: pinned person, else whoever is speaking, else host.
  const spotlightId = pinnedId ?? speakingId ?? room?.hostId;
  const orderedTiles = useMemo(() => {
    const spot = tiles.find((t) => t.id === spotlightId);
    if (!spot) return tiles;
    return [spot, ...tiles.filter((t) => t.id !== spot.id)];
  }, [tiles, spotlightId]);

  const tileCameraOn = (id: string, isYou: boolean) => {
    if (forcedCameraOff[id]) return false;
    if (isYou) return cameraOn;
    if (id === DEMO_CAMERA_ON_ID) return true;
    return false;
  };

  const menuUser = menuUserId ? getUser(menuUserId) : null;
  const reportUser = reportUserId ? getUser(reportUserId) : null;
  const bottomPad = 196;
  const hostMenu = isHost && menuUserId != null && menuUserId !== CURRENT_USER_ID;

  if (!room) {
    return (
      <Screen header="none" background="immersive" scroll={false}>
        <StatusBar style="light" />
        <ErrorState
          tone="immersive"
          title="This room has ended"
          body="Thank you for sitting together. Other circles are here when you are ready."
          actionLabel="Back to rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      </Screen>
    );
  }

  const onLeaveConfirm = () => {
    setLeaveOpen(false);
    void sessionRef.current?.leave();
    sessionRef.current = null;
    endCall();
    feedback('leaveRoom');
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
        connectionLabel={
          connectionState === 'connecting'
            ? 'Connecting…'
            : connectionState === 'reconnecting'
              ? 'Reconnecting…'
              : liveMode === 'livekit'
                ? 'Live circle'
                : 'Demo preview circle'
        }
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
                ? `${peerSafetyNotice.name} has left the room`
                : `A gentle warning for ${peerSafetyNotice.name} (${peerSafetyNotice.level} of 3)`
            }
            message={
              peerSafetyNotice.level === 1
                ? 'Our AI safety check noticed something that may not feel kind. We are keeping an eye out together.'
                : peerSafetyNotice.level === 2
                  ? 'Their mic is paused for this room after a second safety warning.'
                  : 'After three safety warnings, they have left the room so the circle can feel safe again.'
            }
          />
        </View>
      ) : null}
      {/* Never stack on the peer safety banner (warn/remove). */}
      {removedMemberNotice && !peerSafetyNotice ? (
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
      {!activeWarning && !peerSafetyNotice ? (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: 84, left: 16, right: 16, zIndex: 3, alignItems: 'center' }}
          accessibilityLiveRegion="polite"
        >
          <View
            style={{
              flexDirection: 'row', gap: 6, alignItems: 'center',
              paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
              backgroundColor: 'rgba(15,30,75,0.62)',
            }}
          >
            <Text variant="caption" style={{ color: 'rgba(255,255,255,0.88)' }}>
              AI safety checks are on, to help this circle stay kind
            </Text>
          </View>
        </View>
      ) : null}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 12,
          paddingHorizontal: 16,
          paddingTop: 118,
          paddingBottom: bottomPad,
          justifyContent: 'center',
        }}
        showsVerticalScrollIndicator={false}
      >
        {orderedTiles.map((t, index) => {
          const isSpotlight = index === 0 && orderedTiles.length > 1;
          const canAct = !t.isYou;
          return (
            <Animated.View
              key={t.id}
              layout={layoutTransition(reduceMotion)}
              style={{
                width: isSpotlight ? '100%' : '48%',
                flexGrow: isSpotlight ? 1 : 0,
                maxWidth: isSpotlight ? '100%' : '48%',
              }}
            >
              <ParticipantTile
                name={t.name}
                index={index}
                spotlight={isSpotlight}
                pinned={pinnedId === t.id}
                onPress={() => setPinnedId((cur) => (cur === t.id ? null : t.id))}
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
                reactionGlyph={
                  reactions.filter((r) => r.fromId === t.id).slice(-1)[0]
                    ? LIVE_REACTIONS.find(
                        (r) => r.kind === reactions.filter((x) => x.fromId === t.id).slice(-1)[0]?.kind,
                      )?.glyph ?? null
                    : null
                }
                reactionKey={reactions.filter((r) => r.fromId === t.id).slice(-1)[0]?.id ?? null}
                connectionQuality={t.isYou ? 3 : ((index % 3) + 1) as 1 | 2 | 3}
                showHostMenu={canAct}
                onLongPress={canAct ? () => openParticipantMenu(t.id) : undefined}
                onMenuPress={canAct ? () => openParticipantMenu(t.id) : undefined}
              />
            </Animated.View>
          );
        })}
      </ScrollView>
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute', left: 0, right: 0, bottom: 118, zIndex: 6,
          flexDirection: 'row', justifyContent: 'center', gap: 10,
        }}
      >
        {LIVE_REACTIONS.map((r) => (
          <Pressable
            key={r.kind}
            accessibilityRole="button"
            accessibilityLabel={r.label}
            onPress={() => {
              haptic('light');
              void sessionRef.current?.sendReaction(r.kind);
            }}
            style={{
              minWidth: 52, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
              paddingHorizontal: 10, backgroundColor: 'rgba(15,30,75,0.78)',
              borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
            }}
          >
            <Text variant="headline" style={{ color: '#F2D492' }}>{r.glyph}</Text>
            <Text variant="caption" style={{ color: 'rgba(255,255,255,0.92)', fontSize: 12 }}>{r.label.replace('Send ', '').replace('I am with you', 'With you')}</Text>
          </Pressable>
        ))}
      </View>
      <LiveCaptions visible={captionsOn && !chatOpen} />
      {chatOpen ? (
        <CallChatPanel
          messages={chatMessages}
          currentUserId={CURRENT_USER_ID}
          onClose={() => setChatOpen(false)}
          onSend={(body) => void sessionRef.current?.sendChat(body)}
        />
      ) : null}
      <CallDock
        micOn={micOn}
        cameraOn={cameraOn}
        handRaised={handRaised}
        speakerOn={speakerOn}
        captionsOn={captionsOn}
        chatOpen={chatOpen}
        unreadChat={unreadChat}
        onCaptions={() => {
          setCaptionsOn((v) => !v);
          toast.show({ title: captionsOn ? 'Captions off' : 'Demo captions preview on · tap a language', tone: 'neutral' });
        }}
        onSpeaker={() => {
          setSpeakerOn((v) => {
            void sessionRef.current?.setSpeaker(!v);
            return !v;
          });
          toast.show({ title: speakerOn ? 'Earpiece' : 'Speaker on', tone: 'neutral' });
        }}
        onChat={() => setChatOpen((v) => !v)}
        onMic={() => {
          if (muteForced) {
            toast.show({ title: 'Your mic is paused after a safety warning', tone: 'warning' });
            return;
          }
          setMicOn((v) => {
            void sessionRef.current?.setMic(!v);
            return !v;
          });
        }}
        onCamera={() =>
          setCameraOn((v) => {
            void sessionRef.current?.setCamera(!v);
            return !v;
          })
        }
        onHand={() =>
          setHandRaised((v) => {
            void sessionRef.current?.setHandRaised(!v);
            return !v;
          })
        }
        onLeave={() => setLeaveOpen(true)}
      />
      <ConfirmSheet
        visible={leaveOpen}
        variant="immersive"
        tone="danger"
        title={isHost ? 'End the room for everyone?' : 'Leave this room?'}
        message={
          isHost
            ? 'Everyone will be invited to reflect for a moment.'
            : 'Next, a short moment to reflect on the people you met.'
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
                title="Mute for now"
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
                title="Remove from room"
                leading="person-remove-outline"
                onPress={() => {
                  if (menuUserId) removeParticipant(menuUserId);
                  toast.show({ title: 'Removed from this room', tone: 'neutral' });
                  setMenuUserId(null);
                }}
              />
            </>
          ) : null}
          <ListRow
            title="Report a concern"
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
