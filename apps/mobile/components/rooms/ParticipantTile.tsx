import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar, Badge, GlassSurface, Text } from '@isangha/ui';
import { CoverArt } from '../ui/CoverArt';
import { useTheme } from '../../lib/theme';

type Props = {
  name: string;
  isHost?: boolean;
  isYou?: boolean;
  muted?: boolean;
  handRaised?: boolean;
  speaking?: boolean;
  cameraOn?: boolean;
};

export function ParticipantTile({
  name,
  isHost,
  isYou,
  muted,
  handRaised,
  speaking,
  cameraOn,
}: Props) {
  const { immersive, radius } = useTheme();
  const label = isYou ? 'You' : name;
  const a11y = `${name}${isHost ? ', host' : ''}${isYou ? ', you' : ''}${speaking ? ', speaking' : ''}${muted ? ', muted' : ''}`;

  return (
    <GlassSurface
      level="immersive"
      radius="xl"
      padding={0}
      accessibilityLabel={a11y}
      style={{ aspectRatio: 3 / 4, overflow: 'hidden' }}
    >
      {cameraOn && isYou ? (
        <CoverArt variant="night" height={240} radius={radius.xl} style={StyleSheet.absoluteFill} />
      ) : null}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12 }}>
        <Avatar
          name={name}
          size="lg"
          variant="immersive"
          ring={speaking ? 'speaking' : 'none'}
          decorative={false}
        />
        <Text variant="label" style={{ color: immersive.text as string }}>
          {label}
        </Text>
        {isHost ? <Badge label="Host" tone="immersive" size="sm" /> : null}
      </View>
      <View style={{ position: 'absolute', left: 10, bottom: 10, flexDirection: 'row', gap: 6 }}>
        {muted ? (
          <Ionicons name="mic-off" size={16} color={immersive.textSecondary as string} />
        ) : null}
        {handRaised ? (
          <Ionicons name="hand-left" size={16} color={immersive.textSecondary as string} />
        ) : null}
      </View>
    </GlassSurface>
  );
}