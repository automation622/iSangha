import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Avatar,
  AvatarStack,
  Badge,
  Banner,
  Chip,
  GhostButton,
  ListGroup,
  ListRow,
  LivePill,
  PrimaryButton,
  SecondaryButton,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CircleAgreements } from '../../components/rooms/CircleAgreements';
import {
  categoryCoverVariant,
  durationLabel,
  formatLanguagesList,
  formatStartedAgo,
  participantNames,
  recurrenceLabel,
  roomCapacity,
  seatsTaken,
} from '../../components/rooms/roomHelpers';
import { CoverArt } from '../../components/ui/CoverArt';
import { ErrorState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { loadLocal, saveLocal } from '../../lib/localStore';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';

export default function RoomDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { categoryCover, radius } = useTheme();
  const {
    getRoom,
    getUser,
    checkJoinGate,
    startCall,
    roomReminders,
    toggleRoomReminder,
    verificationStatus,
    matchForRoom,
  } = useApp();

  const room = getRoom(id);
  const gate = room ? checkJoinGate(room.id) : { ok: false as const, reason: 'not_found' as const };
  const [reminderOn, setReminderOn] = useState(room ? roomReminders.has(room.id) : false);
  const [waitlisted, setWaitlisted] = useState(false);
  const [lockedOverride, setLockedOverride] = useState<boolean | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [admitted, setAdmitted] = useState<string[]>([]);
  useEffect(() => {
    if (!id) return;
    loadLocal(`waitlist-${id}`, { joined: false }).then((v) => setWaitlisted(!!v.joined));
  }, [id]);
  const toggleWaitlist = () => {
    if (!room) return;
    const next = !waitlisted;
    setWaitlisted(next);
    saveLocal(`waitlist-${room.id}`, { joined: next });
    toast.show({ title: next ? 'You are on the list — we will let you know if a seat opens' : 'Off the list — no worries', tone: 'success' });
  };

  const cover = room?.coverVariant ?? categoryCoverVariant(room?.category ?? '', categoryCover);

  const footer = useMemo(() => {
    if (!room) return null;
    const isHost = room.hostId === CURRENT_USER_ID;
    if (isHost) {
      return (
        <PrimaryButton
          testID="room-start"
          title="Start room"
          icon="mic-outline"
          size="lg"
          fullWidth
          onPress={() => {
            startCall(room.id, true);
            router.replace(`/rooms/call?roomId=${room.id}&role=host&cam=off`);
          }}
        />
      );
    }
    if (!gate.ok && gate.reason === 'soul_sync') {
      return (
        <PrimaryButton testID="room-continue-soul-sync" title="Continue Soul Sync" size="lg" fullWidth onPress={() => router.push('/soul-sync')} />
      );
    }
    if (!gate.ok && gate.reason === 'karma') {
      return (
        <PrimaryButton testID="room-reflect" title="Take a moment to reflect" size="lg" fullWidth onPress={() => router.push('/karma/feedback')} />
      );
    }
    if (!gate.ok && gate.reason === 'banned') {
      return <SecondaryButton title="Access paused for 24 hours" size="lg" fullWidth disabled />;
    }
    if (room.isLive && !gate.ok && gate.reason === 'full') {
      const fullLabel = room.scheduledAt
        ? `This circle is full — next session ${room.scheduledAt}`
        : 'This circle is full — next session';
      return (
        <View style={{ gap: 12, flex: 1 }}>
          <PrimaryButton testID="room-waitlist" title={waitlisted ? 'On the waiting list — tap to leave' : 'Join the waiting list'} size="lg" fullWidth onPress={toggleWaitlist} />
          <SecondaryButton title={fullLabel} size="lg" fullWidth disabled />
          <GhostButton testID="room-see-other-circles" title="See other circles" size="lg" onPress={() => router.replace('/(tabs)/rooms')} />
        </View>
      );
    }
    if (room.isLive && room.isLocked) {
      return (
        <PrimaryButton
          testID="room-ask-to-join"
          title="Ask to join"
          size="lg"
          fullWidth
          onPress={() => router.push(`/rooms/waiting?roomId=${room.id}&request=1`)}
        />
      );
    }
    if (room.isLive) {
      return (
        <PrimaryButton
          testID="room-join"
          title="Join this circle"
          size="lg"
          fullWidth
          onPress={() => router.push(`/rooms/waiting?roomId=${room.id}`)}
        />
      );
    }
  const onRemind = () => {
      const next = toggleRoomReminder(room.id);
      setReminderOn(next);
      toast.show({
        title: next ? "We'll gently remind you before it starts" : 'Reminder off — no worries',
        tone: 'neutral',
      });
    };
    return reminderOn ? (
      <SecondaryButton testID="room-remind-toggle" title="Reminder on" icon="alarm" size="lg" fullWidth onPress={onRemind} />
    ) : (
      <PrimaryButton testID="room-remind-toggle" title="Remind me" icon="alarm-outline" size="lg" fullWidth onPress={onRemind} />
    );
  }, [room, gate, reminderOn, router, startCall, toggleRoomReminder, toast, waitlisted]);

  if (!room) {
    return (
      <Screen title="Room" back scroll={false}>
        <ErrorState
          title="This room isn't available"
          body="It may have ended, or the link may have changed. Other circles are waiting."
          actionLabel="Back to rooms"
          onAction={() => router.replace('/(tabs)/rooms')}
        />
      </Screen>
    );
  }

  const host = getUser(room.hostId);
  const isHost = room.hostId === CURRENT_USER_ID;
  const recur = recurrenceLabel(room);
  const taken = seatsTaken(room);
  const cap = roomCapacity(room);

  const hero = (
    <View style={{ gap: 16, marginBottom: 4 }}>
      <View style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
        <CoverArt variant={cover} height={148} radius={radius.xl}>
          <View style={{ position: 'absolute', top: 12, left: 12 }}>
            {room.isLive ? (
              <LivePill />
            ) : (
              <Badge solid icon="calendar-outline" label={room.scheduledAt ?? 'Upcoming'} tone="accent" />
            )}
          </View>
        </CoverArt>
      </View>
      <Text variant="title1">{room.title}</Text>
      {(() => {
        const match = matchForRoom(room.id);
        if (!match || match.percent <= 0) return null;
        return (
          <Badge
            tone="accent"
            size="sm"
            icon="sparkles-outline"
            label={match.why || 'May fit you'}
          />
        );
      })()}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {(room.tags ?? [room.category]).map((tag) => (
          <Chip key={tag} label={tag} variant="tag" tone="accent" />
        ))}
      </View>
    </View>
  );

  let banner: React.ReactNode = null;
  if (!gate.ok && gate.reason === 'banned') {
    banner = (
      <Banner
        tone="danger"
        title="Room access paused"
        message="Joining is paused for 24 hours after a guidelines removal, to keep circles safe. You are welcome back after that."
      />
    );
  } else if (!isHost && !gate.ok && gate.reason === 'soul_sync') {
    banner = (
      <Banner
        tone="info"
        title="A few answers before you join"
        message="They help us suggest circles that may feel right for you."
      />
    );
  } else if (!isHost && !gate.ok && gate.reason === 'karma') {
    banner = (
      <Banner
        tone="warning"
        title="A moment to close your last circle"
        message="A short reflection helps everyone in that circle feel heard."
      />
    );
  }

  const whenValue = room.isLive ? `Live now · ${formatStartedAgo(room).toLowerCase()}` : room.scheduledAt ?? 'Soon';

  return (
    <Screen
      title={room.title}
      largeTitle={hero}
      header="large"
      back
      footer={footer}
    >
      {banner}
      <CircleAgreements description={room.description} />
      <SectionHeaderCompat title="Host" />
      <ListGroup>
        <ListRow
          title={host.name}
          subtitle="Host"
          leading={<Avatar name={host.name} size="md" ring="host" decorative={false} />}
          trailing={
            (host.verified ?? false) || (room.hostId === CURRENT_USER_ID && verificationStatus === 'verified') ? (
              <Badge tone="success" icon="shield-checkmark" label="Verified" size="sm" />
            ) : (
              'none'
            )
          }
        />
      </ListGroup>
      <SectionHeaderCompat title={room.isLive ? "Who's here" : "Who's going"} />
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <AvatarStack
            size="md"
            names={[host.name, ...(room.participantIds ?? []).map((pid) => getUser(pid).name)]}
          />
          <Text variant="bodyStrong">{taken} of {cap} seats filled</Text>
        </View>
        <Text variant="footnote" tone="secondary">
          {participantNames(room, getUser)}
        </Text>
      </View>
      <SectionHeaderCompat title="Details" />
      <ListGroup>
        <ListRow title="When" leading="time-outline" value={whenValue} trailing="none" />
        <ListRow title="Length" leading="hourglass-outline" value={durationLabel(room)} trailing="none" />
        {recur ? <ListRow title="Repeats" leading="repeat" value={recur} trailing="none" /> : null}
        <ListRow title="Languages" leading="language-outline" value={formatLanguagesList(room)} trailing="none" />
        <ListRow
          title="Joining"
          leading={room.isLocked ? 'lock-closed-outline' : 'lock-open-outline'}
          value={room.isLocked ? 'Host welcomes each person' : 'Open to all'}
          trailing="none"
        />
      </ListGroup>

      {isHost ? (
        <>
          <SectionHeaderCompat title="Hosting" />
          <ListGroup>
            <ListRow title="Welcome each person myself" subtitle="You will see each request before they join" switchValue={lockedOverride ?? room.isLocked} onSwitchChange={(v) => { setLockedOverride(v); toast.show({ title: v ? 'You will welcome each person' : 'Room open to all' }); }} />
            <ListRow title="Waitlist" subtitle={admitted.length ? `Welcomed: ${admitted.join(', ')}` : 'People waiting will appear here'} trailing="none" />
            <ListRow title="Welcome next person" leading="person-add-outline" onPress={() => { setAdmitted((a) => [...a, 'Sana Sheikh']); toast.show({ title: 'Preview — in a live room, they would be welcomed in', tone: 'success' }); }} />
            <ListRow title="Share room" leading="share-outline" onPress={() => toast.show({ title: 'Preview — invite links are not connected yet' })} />
            <ListRow title={room.isLive ? 'End room' : 'Cancel room'} leading="close-circle-outline" destructive onPress={() => setCancelOpen(true)} />
          </ListGroup>
        </>
      ) : null}
      <SectionHeaderCompat title="People" />
      <ListGroup>
        {(room.participantIds ?? []).map((pid) => {
          const u = getUser(pid);
          return <ListRow key={pid} title={u.name} subtitle="In this circle" leading={<Avatar name={u.name} size="sm" />} trailing={u.verified ? <Badge tone="success" icon="shield-checkmark" label="Verified" size="sm" /> : 'none'} />;
        })}
      </ListGroup>
      <ConfirmSheet visible={cancelOpen} title={room.isLive ? 'End this room?' : 'Cancel this room?'} message="Everyone will be notified gently." confirmLabel={room.isLive ? 'End room' : 'Cancel room'} cancelLabel="Keep room" tone="danger" onConfirm={() => { setCancelOpen(false); toast.show({ title: 'Room closed — thank you for hosting' }); router.replace('/rooms/my?tab=hosting'); }} onCancel={() => setCancelOpen(false)} />
    </Screen>
  );
}

function SectionHeaderCompat({ title }: { title: string }) {
  return (
    <Text variant="title3" style={{ marginTop: 8 }}>
      {title}
    </Text>
  );
}