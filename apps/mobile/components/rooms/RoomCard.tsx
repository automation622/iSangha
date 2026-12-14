import { Pressable, View } from 'react-native';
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
import { CoverArt } from '../ui/CoverArt';
import { useTheme } from '../../lib/theme';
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

export function RoomCard({
  room,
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
  const { colors, categoryCover, radius } = useTheme();
  const cover = room.coverVariant ?? categoryCoverVariant(room.category, categoryCover);

  if (variant === 'row') {
    return (
      <ListRow
        title={room.title}
        subtitle={room.isLive ? liveMeta(room) : room.scheduledAt ?? 'Upcoming'}
        leading={
          <CoverArt variant={cover} height={40} radius={radius.sm} style={{ width: 40 }} />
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={room.title}
          onPress={onPress}
          style={{ flexDirection: 'row', gap: 12 }}
        >
          <CoverArt variant={cover} height={56} radius={radius.md} style={{ width: 56 }} />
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
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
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
        </Pressable>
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
  const resolvedPercent = matchPercent ?? room.matchPercent ?? 70;
  const badgeLabel = matchLabel(room, matchPercent);
  const a11y = `${room.title}. Live now, ${formatStartedAgo(room).toLowerCase()}. ${hostDisplay(room, getUser, hostLabel)}. ${taken} of ${cap} seats taken. ${resolvedPercent} percent match.`;

  return (
    <GlassCard
      padding={20}
      radius="xl"
      tint={cover}
      onPress={onPress}
      accessibilityLabel={a11y}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <LivePill size="sm" />
        <Text variant="footnote" tone="tertiary" style={{ marginLeft: 8 }}>
          {formatStartedAgo(room)}
        </Text>
        <View style={{ flex: 1 }} />
        <View style={{ alignItems: 'flex-end', maxWidth: '55%' }}>
          <Badge tone="accent" size="sm" icon="sparkles-outline" label={badgeLabel} />
          {matchWhy ? (
            <Text variant="caption" tone="tertiary" numberOfLines={2} style={{ marginTop: 4, textAlign: 'right' }}>
              {matchWhy}
            </Text>
          ) : null}
        </View>
      </View>
      <Text variant="title3" numberOfLines={2}>
        {room.title}
      </Text>
      {room.description ? (
        <Text variant="callout" tone="secondary" numberOfLines={2} style={{ marginTop: 6 }}>
          {room.description}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
        {shown.map((tag) => (
          <Chip key={tag} label={tag} variant="tag" tone="accent" />
        ))}
        {extra > 0 ? <Chip label={`+${extra}`} variant="tag" tone="neutral" /> : null}
        {room.isLocked ? <Badge label="Host approval" icon="lock-closed-outline" tone="warning" size="sm" /> : null}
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
          <Text variant="footnote" tone="warning" style={{ marginLeft: 4 }}>
            · {left} seats left
          </Text>
        ) : null}
        {left <= 0 ? (
          <View style={{ marginLeft: 8 }}>
            <Badge label="Full" tone="warning" size="sm" />
          </View>
        ) : null}
      </View>
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </GlassCard>
  );
}