import { View } from 'react-native';
import { Avatar, Badge, GlassCard, Text } from '@isangha/ui';
import { firstName } from '../../lib/format';

type Props = {
  name: string;
  isSelf: boolean;
  isHost: boolean;
};

export function PersonCard({ name, isSelf, isHost }: Props) {
  const fn = firstName(name);
  return (
    <GlassCard tint="accent">
      <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
        <Avatar name={name} size="lg" decorative={false} accessibilityLabel={name} />
        <View style={{ flex: 1, gap: 6 }}>
          {isSelf ? (
            <>
              <Text variant="title2">Now, reflect on yourself</Text>
              <Text variant="callout" tone="secondary">
                How present were you in this room?
              </Text>
            </>
          ) : (
            <>
              <Text variant="title2">{name}</Text>
              {isHost ? (
                <Badge label="Host" tone="accent" size="sm" />
              ) : (
                <Text variant="footnote" tone="tertiary">
                  Participant
                </Text>
              )}
              <Text variant="callout" tone="secondary">
                How did {fn} show up today?
              </Text>
            </>
          )}
        </View>
      </View>
    </GlassCard>
  );
}