import * as Haptics from 'expo-haptics';
import { StyleSheet, Text, View } from 'react-native';
import { TextField } from '@isangha/ui';
import { AnimatedPressable } from './motion/AnimatedPressable';
import { useTheme } from '../lib/theme';
import type { MoodLevel } from '../lib/aiClient';

const MOODS: { id: MoodLevel; label: string; emoji: string }[] = [
  { id: 'calm', label: 'Calm', emoji: '🌿' },
  { id: 'okay', label: 'Okay', emoji: '🙂' },
  { id: 'stressed', label: 'Stressed', emoji: '🌊' },
  { id: 'low', label: 'Low', emoji: '🌧' },
  { id: 'energized', label: 'Energized', emoji: '✨' },
];

type Props = {
  mood: MoodLevel | null;
  note: string;
  onSelect: (m: MoodLevel) => void;
  onNoteChange: (n: string) => void;
};

export function MoodCheckIn({ mood, note, onSelect, onNoteChange }: Props) {
  const { colors, fontSize, spacing } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel="Daily mood check-in"
      style={[
        styles.wrap,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          padding: spacing.md,
          borderRadius: 20,
        },
      ]}
    >
      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.bodyLarge, color: colors.textPrimary }}>
        How are you today?
      </Text>
      <View style={styles.row}>
        {MOODS.map((m) => (
          <AnimatedPressable
            key={m.id}
            accessibilityRole="button"
            accessibilityLabel={`Mood ${m.label}`}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelect(m.id);
            }}
            style={[
              styles.moodBtn,
              {
                borderColor: mood === m.id ? colors.actionPrimary : colors.border,
                backgroundColor: mood === m.id ? colors.baseBlue2 : colors.background,
              },
            ]}
          >
            <Text style={{ fontSize: 22 }}>{m.emoji}</Text>
            <Text
              style={{
                fontFamily: 'Barlow_500Medium',
                fontSize: fontSize.bodySmall,
                color: colors.textSecondary,
              }}
            >
              {m.label}
            </Text>
          </AnimatedPressable>
        ))}
      </View>
      <TextField
        label="Note (optional)"
        placeholder="A word about your day..."
        value={note}
        onChangeText={onNoteChange}
        multiline
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: StyleSheet.hairlineWidth, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodBtn: {
    minWidth: 72,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 8,
    gap: 2,
  },
});