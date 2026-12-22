import { memo } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  AvatarStack,
  Badge,
  Chip,
  Divider,
  GlassCard,
  IconButton,
  LivePill,
  ListRow,
  PressableScale,
  Text,
} from '@isangha/ui';
import type { Room } from '../../lib/seed';
import { useTheme } from '../../lib/theme';
import { cinematicAt, PIXEL } from '../../lib/cinematic';
import { BlurUpImage } from '../motion/BlurUpImage';
import {
  categoryCoverVariant,
  durationLabel,
  formatLanguages,
  formatStartedAgo,
  goingLabel,
  hostDisplay,
  hostFirstName,
  liveMeta,
  matchLabel,
  recurrenceLabel,
  scheduledWithDuration,
  seatsLeft,
  seatsTaken,
} from './roomHelpers';

export interface RoomCardProps {
  room: Room;
  /** List position — drives no-adjacent-repeat imagery. */
  index?: number;
  variant: 'live' | 'upcoming' | 'row';
  onPress: () => void;
  reminderOn?: boolean;
  onToggleReminder?: () => void;
  hostLabel?: string;
  action?: React.ReactNode;
  getUser: (id: string) => { id: string; name: string };
  matchPercent?: number;
  matchWhy?: string;
}

function RoomCardInner({
  room,
  index = 0,
  variant,
  onPress,
  reminderOn,
  onToggleReminder,
  hostLabel,
  action,
  getUser,
  matchPercent,
  matchWhy,
}: RoomCardProps) {
  const { colors, categoryCover, radius, hero } = useTheme();
  const cover = room.coverVariant ?? categoryCoverVariant(room.category, categoryCover);

  if (variant === 'row') {
    return (
      <ListRow
        testID={`room-card-${room.id}`}
        title={room.title}
        subtitle={room.isLive ? liveMeta(room) : room.scheduledAt ?? 'Upcoming'}
        leading={
          <BlurUpImage source={cinematicAt('rooms', index)} recyclingKey={`room:${room.id}:row`} containerStyle={{ width: 40, height: 40, borderRadius: radius.sm }} />
        }
        trailing={
          room.isLive ? (
            <LivePill size="sm" />
          ) : (
            'chevron'
          )
        }
        onPress={onPress}
      />
    );
  }

  if (variant === 'upcoming') {
    const recur = recurrenceLabel(room);
    const upcomingBadge = matchLabel(room, matchPercent);
    return (
      <GlassCard padding={16}>
        <PressableScale
          testID={`room-card-${room.id}`}
          accessibilityRole="button"
          accessibilityLabel={room.title}
          onPress={onPress}
          scaleTo={0.985}
          haptic="light"
          style={{ flexDirection: 'row', gap: 16 }}
        >
          <BlurUpImage source={cinematicAt('rooms', index + 1)} recyclingKey={`room:${room.id}:upcoming`} containerStyle={{ width: 88, height: 88, borderRadius: radius.lg }} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="headline" numberOfLines={2}>
              {room.title}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary as string} />
              <Text variant="footnote" tone="secondary">
                {scheduledWithDuration(room)}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
              {recur ? <Badge label={recur} size="sm" icon="repeat" tone="accent" /> : null}
              {(matchPercent != null || room.matchPercent != null) ? (
                <Badge tone="accent" size="sm" icon="sparkles-outline" label={upcomingBadge} />
              ) : null}
            </View>
            {matchWhy ? (
              <Text variant="caption" tone="tertiary" numberOfLines={2}>
                {matchWhy}
              </Text>
            ) : null}
          </View>
        </PressableScale>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 8 }}>
          <Avatar name={getUser(room.hostId).name} size="xs" decorative />
          <Text variant="footnote">{hostFirstName(room, getUser)}</Text>
          <AvatarStack
            size="xs"
            names={(room.participantIds ?? []).map((id) => getUser(id).name)}
          />
          <Text variant="footnote" style={{ fontWeight: '600' as const }}>
            {goingLabel(room)}
          </Text>
          <View style={{ flex: 1 }} />
          {onToggleReminder ? (
            <IconButton
              testID={`room-remind-${room.id}`}
              icon="alarm-outline"
              activeIcon="alarm"
              active={reminderOn}
              variant="ghost"
              size={40}
              accessibilityLabel={reminderOn ? 'Reminder on' : 'Remind me'}
              onPress={onToggleReminder}
            />
          ) : null}
        </View>
        {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
      </GlassCard>
    );
  }

  const left = seatsLeft(room);
  const taken = seatsTaken(room);
  const cap = room.capacity ?? 5;
  const tags = room.tags ?? [];
  const shown = tags.slice(0, 3);
  const extra = tags.length - shown.length;
  const badgeLabel = matchLabel(room, matchPercent);
  const a11y = `${room.title}. Live now, ${formatStartedAgo(room).toLowerCase()}. ${hostDisplay(room, getUser, hostLabel)}. ${taken} of ${cap} seats filled. This circle may fit you.`;

  return (
    <GlassCard
      testID={`room-card-${room.id}`}
      padding={20}
      radius="xl"
      tint={cover}
      onPress={onPress}
      accessibilityLabel={a11y}
    >
      <View style={{ marginHorizontal: -20, marginTop: -20, marginBottom: 16, height: 176, backgroundColor: hero.surface }} accessible={false}>
        <BlurUpImage source={cinematicAt('rooms', index)} recyclingKey={`room:${room.id}:live`} containerStyle={{ width: '100%', height: '100%' }} />
        <LinearGradient colors={[...hero.scrim]} locations={[0, 0.55, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
        <View style={{ position: 'absolute', left: 16, bottom: 12, right: 16, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {Array.from({ length: cap }).map((_, i) => (
              <View key={i} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: i < taken ? '#2E9E6B' : hero.chipBorder }} />
            ))}
          </View>
          <Text variant="caption" style={{ color: hero.textSecondary }}>{taken} of {cap} seats</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <LivePill size="sm" />
        <Text variant="footnote" tone="tertiary" style={{ marginLeft: 8 }}>
          {formatStartedAgo(room)}
        </Text>
        <View style={{ flex: 1 }} />
        <Badge
          tone="accent"
          size="sm"
          icon="sparkles-outline"
          label={matchWhy ?? badgeLabel}
        />
      </View>
      <Text variant="title3" numberOfLines={2}>
        {room.title}
      </Text>
      {room.description ? (
        <Text variant="callout" tone="secondary" numberOfLines={2} style={{ marginTop: 8 }}>
          {room.description}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
        {shown.map((tag) => (
          <Chip key={tag} label={tag} variant="tag" tone="accent" />
        ))}
        {extra > 0 ? <Chip label={`+${extra}`} variant="tag" tone="neutral" /> : null}
        {room.isLocked ? <Badge label="Host welcomes you" icon="lock-closed-outline" tone="neutral" size="sm" /> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="language-outline" size={14} color={colors.textSecondary as string} />
          <Text variant="footnote" tone="secondary">
            {formatLanguages(room)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="time-outline" size={14} color={colors.textSecondary as string} />
          <Text variant="footnote" tone="secondary">
            {durationLabel(room)}
          </Text>
        </View>
      </View>
      <Divider style={{ marginVertical: 16 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Avatar name={getUser(room.hostId).name} size="xs" ring="host" decorative />
        <Text variant="footnote" style={{ marginLeft: 8, flex: 1 }}>
          {hostDisplay(room, getUser, hostLabel)}
        </Text>
        <AvatarStack size="xs" names={(room.participantIds ?? []).map((id) => getUser(id).name)} />
        <Text variant="footnote" style={{ marginLeft: 8, fontWeight: '600' as const }}>
          {taken} of {cap}
        </Text>
        {left <= 2 && left > 0 ? (
          <Text variant="footnote" tone="secondary" style={{ marginLeft: 4 }}>
            · room for {left} more
          </Text>
        ) : null}
        {left <= 0 ? (
          <View style={{ marginLeft: 8 }}>
            <Badge label="Full" tone="neutral" size="sm" />
          </View>
        ) : null}
      </View>
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </GlassCard>
  );
}
/** Memoized: rooms render in lists; props are item-derived. */
export const RoomCard = memo(RoomCardInner);
