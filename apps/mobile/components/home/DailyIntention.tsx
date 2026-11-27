import { View } from 'react-native';
import { GlassSurface, Text } from '@isangha/ui';

const QUOTES = [
  'Rest is part of the practice.',
  'Breathe in calm. Breathe out what you don\'t need.',
  "You don't have to carry it all today.",
  'Small steps still move you forward.',
  'Listen to understand, not to fix.',
  'Be as kind to yourself as you are to others.',
  'You belong here, exactly as you are.',
];

export function DailyIntention() {
  const day = new Date().getDay();
  const quote = QUOTES[day] ?? QUOTES[0];
  return (
    <GlassSurface level="subtle" radius="xl" padding={20}>
      <Text variant="overline" tone="tertiary">
        A THOUGHT FOR TODAY
      </Text>
      <View style={{ marginTop: 8 }}>
        <Text variant="title3" tone="secondary">
          {quote}
        </Text>
      </View>
    </GlassSurface>
  );
}