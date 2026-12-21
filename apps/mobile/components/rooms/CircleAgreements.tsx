import { View } from 'react-native';
import { GlassCard, Text, type IconName } from '@isangha/ui';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../lib/theme';

const ROWS: { icon: IconName; text: string }[] = [
  { icon: 'lock-closed-outline', text: "What's shared here is held with care" },
  { icon: 'ear-outline', text: 'Listen without fixing' },
  { icon: 'videocam-off-outline', text: 'Camera is always optional' },
];

export function CircleAgreements({ description }: { description?: string }) {
  const { colors } = useTheme();
  return (
    <GlassCard>
      {description ? (
        <Text variant="body" style={{ marginBottom: description ? 16 : 0 }}>
          {description}
        </Text>
      ) : null}
      <Text variant="overline" tone="tertiary">
        Circle agreements
      </Text>
      <View style={{ gap: 12, marginTop: 12 }}>
        {ROWS.map((row) => (
          <View key={row.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name={row.icon} size={18} color={colors.textAccent as string} />
            <Text variant="callout">{row.text}</Text>
          </View>
        ))}
      </View>
    </GlassCard>
  );
}