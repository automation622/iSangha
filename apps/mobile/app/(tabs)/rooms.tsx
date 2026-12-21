import { useMemo, useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { exit, layoutTransition } from '../../lib/motion';
import {
  GlassCard,
  IconButton,
  ListGroup,
  ListRow,
  PrimaryButton,
  SectionHeader,
  SkeletonCard,
  Text,
} from '@isangha/ui';
import { pickBestRoom } from '@isangha/shared';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/brand/LogoMark';
import { GateBanner } from '../../components/home/GateBanner';
import { RoomCard } from '../../components/rooms/RoomCard';
import { RoomFilters, matchesRoomFilter, type RoomFilterId } from '../../components/rooms/RoomFilters';
import { EmptyState } from '../../components/ui/EmptyState';
import { DemoMenuSheet } from '../../components/shell/DemoMenuSheet';
import { useToast } from '../../components/shell/Toast';
import { CURRENT_USER_ID, seedRoomHighlights } from '../../lib/seed';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { CinematicHero, TAB_HERO_HEIGHT } from '../../components/product/Cinematic';
import { cinematic, cinematicAt, cinematicForId, PIXEL } from '../../lib/cinematic';
import { SharedElementSource } from '../../components/motion/SharedElement';
import { SwipeableRow } from '../../components/motion/SwipeableRow';
import { roomToMatchable } from '../../lib/matching';
import { SoulSyncExplainCard } from '../../components/wow/WowCards';

/**
 * Rooms list: Skeleton while `loading`, EmptyState when filtered lists are empty.
 * No separate ErrorState — Screen `refreshable` pull-to-refresh retries via AppContext.refresh.
 */
export default function RoomsHome() {
  const router = useRouter();
  const toast = useToast();
  const { motion, reduceMotion, hero } = useTheme();
  const entering = (index: number) =>
    reduceMotion
      ? undefined
      : FadeInUp.delay(Math.min(index, 5) * 40)
          .springify()
          .damping(motion.spring.snappy.damping)
          .stiffness(motion.spring.snappy.stiffness);
  const [filter, setFilter] = useState<RoomFilterId>('All');
  const [demoOpen, setDemoOpen] = useState(false);
  const {
    rooms,
    loading,
    getUser,
    roomReminders,
    toggleRoomReminder,
    matchForRoom,
    soulSyncAnswers,
    coreSyncAnswers,
    soulSyncBlocked,
    pendingFeedbackSession,
  } = useApp();

  const matchById = useMemo(() => {
    const map = new Map<string, { percent: number; why: string }>();
    for (const room of rooms) {
      const match = matchForRoom(room.id);
      if (match) map.set(room.id, { percent: match.percent, why: match.why });
    }
    return map;
  }, [rooms, matchForRoom]);

  const filtered = useMemo(() => {
    const list = rooms.filter((r) => {
      const livePercent = matchById.get(r.id)?.percent ?? r.matchPercent;
      return matchesRoomFilter({ ...r, matchPercent: livePercent }, filter);
    });
    if (filter === 'for-you') {
      return [...list].sort((a, b) => {
        const pa = matchById.get(a.id)?.percent ?? a.matchPercent ?? 0;
        const pb = matchById.get(b.id)?.percent ?? b.matchPercent ?? 0;
        return pb - pa;
      });
    }
    return list;
  }, [rooms, filter, matchById]);

  const live = filtered.filter((r) => r.isLive);
  const upcoming = filtered.filter((r) => !r.isLive);
  const hostingCount = rooms.filter((r) => r.hostId === CURRENT_USER_ID).length;
  const joinedCount = rooms.filter(
    (r) => r.hostId !== CURRENT_USER_ID && ((r.participantIds ?? []).includes(CURRENT_USER_ID) || roomReminders.has(r.id)),
  ).length;

  const topicLabel = filter !== 'All' && filter !== 'for-you' ? filter : 'live';

  const findMyRoom = () => {
    if (soulSyncBlocked) {
      router.push('/soul-sync');
      return;
    }
    if (pendingFeedbackSession) {
      router.push('/karma/feedback');
      return;
    }
    const best = pickBestRoom(
      coreSyncAnswers,
      rooms.map(roomToMatchable),
    );
    if (!best) {
      toast.show({ title: 'No circle fits just now — that is okay. Try again soon, or start one.', tone: 'neutral' });
      return;
    }
    const room = rooms.find((r) => r.id === best.room.id);
    if (!room) {
      toast.show({ title: 'No circle fits just now — that is okay. Try again soon, or start one.', tone: 'neutral' });
      return;
    }
    if (room.isLive) {
      router.push(`/rooms/waiting?roomId=${room.id}`);
    } else {
      router.push(`/rooms/${room.id}`);
    }
  };

  return (
    <>
    <Screen
      title="Rooms"
      hero={
        <CinematicHero
          image={cinematic.roomCircle}
          eyebrow="Live circles"
          title="Sit together, wherever you are"
          subtitle="Small rooms, kind voices, shared silence"
          height={TAB_HERO_HEIGHT}
        />
      }
      showTabs
      refreshable
      headerLeft={
        <LogoMark variant="glass" size={32} onLongPress={() => setDemoOpen(true)} />
      }
      headerRight={
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <IconButton
            icon="search"
            accessibilityLabel="Search rooms"
            variant="ghost"
            onPress={() => router.push('/rooms/search')}
          />
          <IconButton
            icon="add"
            accessibilityLabel="Create a room"
            variant="ghost"
            onPress={() => router.push('/rooms/create')}
          />
        </View>
      }
    >
      <GateBanner />
      <SectionHeader title="Circle moments · preview" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4, paddingRight: 4 }}>
        {seedRoomHighlights.map((highlight, index) => (
          <Animated.View key={highlight.id} entering={entering(index)} exiting={exit(reduceMotion)} layout={layoutTransition(reduceMotion)} style={{ width: 248 }}>
            <View style={{ height: 148, borderRadius: 24, overflow: 'hidden', backgroundColor: hero.surface, borderWidth: 1, borderColor: hero.border, ...PIXEL.navyShadowSoft }}>
              <Image source={cinematicAt('rooms', index + 2)} resizeMode="cover" accessible={false} style={{ width: '100%', height: '100%' }} />
              <LinearGradient colors={[...hero.scrim]} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
              <View style={{ position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 }}>
                <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: hero.chipBg, borderWidth: 1, borderColor: hero.chipBorder }}><Text variant="overline" style={{ color: hero.eyebrow }}>{highlight.topic}</Text></View>
                <Text variant="callout" style={{ color: hero.text }} numberOfLines={2}>{highlight.body}</Text>
              </View>
            </View>
          </Animated.View>
        ))}
      </ScrollView>

      {(() => {
        const best = [...rooms]
          .map((room) => ({ room, match: matchForRoom(room.id) }))
          .filter((x) => x.match?.eligible)
          .sort((a, b) => (b.match?.percent ?? 0) - (a.match?.percent ?? 0))[0];
        return best ? (
          <SoulSyncExplainCard
            answers={soulSyncAnswers}
            room={best.room}
            match={best.match}
            index={1}
            onOpenRoom={() => router.push(`/rooms/${best.room.id}`)}
          />
        ) : null;
      })()}

      <PrimaryButton
        title="Find my circle"
        icon="sparkles-outline"
        size="lg"
        fullWidth
        onPress={findMyRoom}
        style={{ marginTop: 8 }}
      />

      <RoomFilters value={filter} onChange={setFilter} />

      <SectionHeader title="Live now" count={live.length} />
      {loading ? (
        <View accessible accessibilityLabel="Loading live rooms" accessibilityState={{ busy: true }} style={{ gap: 12 }}>
          <SkeletonCard height={196} />
          <SkeletonCard height={196} />
        </View>
      ) : live.length === 0 ? (
        <EmptyState
          compact
          illustration="rooms"
          title={filter === 'All' ? 'No live circles right now — that is okay' : `No live ${topicLabel} circles right now`}
          body="Circles come and go through the day. See what is coming up, or host a small one if you would like."
          actionLabel="Create a room"
          onAction={() => router.push('/rooms/create')}
        />
      ) : (
        <View style={{ gap: 12 }}>
          {live.map((room, index) => {
            const match = matchById.get(room.id);
            return (
              <Animated.View key={room.id} entering={entering(index)} exiting={exit(reduceMotion)} layout={layoutTransition(reduceMotion)}>
              <SharedElementSource payload={{ image: cinematicForId(room.id, 'rooms', index), title: room.title, subtitle: room.category }} onNavigate={() => router.push(`/rooms/${room.id}`)}>
                {(open) => (
              <RoomCard
                index={index + 1}
                room={room}
                variant="live"
                getUser={getUser}
                matchPercent={match?.percent}
                matchWhy={match?.why}
                onPress={open}
              />
                )}
              </SharedElementSource>
              </Animated.View>
            );
          })}
        </View>
      )}

      <SectionHeader title="Coming up" count={upcoming.length} />
      {loading ? (
        <View accessible accessibilityLabel="Loading upcoming rooms" accessibilityState={{ busy: true }} style={{ gap: 12 }}>
          <SkeletonCard height={120} />
          <SkeletonCard height={120} />
        </View>
      ) : upcoming.length === 0 ? (
        <EmptyState
          compact
          title="Nothing planned yet — that's okay"
          body="New circles will appear here as hosts plan them. No rush."
          actionLabel="Create a room"
          onAction={() => router.push('/rooms/create')}
        />
      ) : (
        <View style={{ gap: 12 }}>
          {upcoming.map((room, index) => {
            const match = matchById.get(room.id);
            return (
              <Animated.View key={room.id} entering={entering(index)} exiting={exit(reduceMotion)} layout={layoutTransition(reduceMotion)}>
              <SwipeableRow right={{ label: roomReminders.has(room.id) ? 'Reminder on' : 'Remind me', onAction: () => { const on = toggleRoomReminder(room.id); toast.show({ title: on ? "We'll gently remind you before it starts" : 'Reminder off — no worries', tone: 'neutral' }); } }}>
              <SharedElementSource payload={{ image: cinematicForId(room.id, 'rooms', index + 2), title: room.title, subtitle: room.category }} onNavigate={() => router.push(`/rooms/${room.id}`)}>
                {(open) => (
              <RoomCard
                index={index + 2}
                room={room}
                variant="upcoming"
                getUser={getUser}
                matchPercent={match?.percent}
                matchWhy={match?.why}
                reminderOn={roomReminders.has(room.id)}
                onToggleReminder={() => {
                  const on = toggleRoomReminder(room.id);
                  toast.show({
                    title: on ? "We'll gently remind you before it starts" : 'Reminder off — no worries',
                    tone: 'neutral',
                  });
                }}
                onPress={open}
              />
                )}
              </SharedElementSource>
              </SwipeableRow>
              </Animated.View>
            );
          })}
        </View>
      )}

      <SectionHeader title="Your rooms" />
      <ListGroup>
        <Animated.View entering={entering(0)} layout={layoutTransition(reduceMotion)}>
        <ListRow
          title="Rooms you host"
          leading="mic-outline"
          value={String(hostingCount)}
          onPress={() => router.push('/rooms/my?tab=hosting')}
        />
        </Animated.View>
        <Animated.View entering={entering(1)} layout={layoutTransition(reduceMotion)}>
        <ListRow
          title="Joined and reminders"
          leading="alarm-outline"
          value={String(joinedCount)}
          onPress={() => router.push('/rooms/my?tab=joined')}
        />
        </Animated.View>
      </ListGroup>
    </Screen>
    <DemoMenuSheet visible={demoOpen} onClose={() => setDemoOpen(false)} />
    </>
  );
}
