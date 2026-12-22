import { View } from 'react-native';
import { GlassCard, PressableScale, Text, useTheme } from '@isangha/ui';

export interface SoulSyncOptionCardProps {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  testID?: string;
}

export function SoulSyncOptionCard({
  label,
  description,
  selected,
  onPress,
  accessibilityLabel,
  testID,
}: SoulSyncOptionCardProps) {
  const { colors, radius } = useTheme();

  return (
    <PressableScale
      testID={testID}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      style={{ width: '100%' }}
    >
      <GlassCard
        level="card"
        padding={16}
        style={
          selected
            ? {
                minHeight: 64,
                borderWidth: 1.5,
                borderColor: colors.accent as string,
                backgroundColor: colors.accentSoft as string,
              }
            : { minHeight: 64 }
        }
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: radius.pill,
              borderWidth: 1.5,
              borderColor: selected ? (colors.accent as string) : (colors.controlBorder as string),
              backgroundColor: selected ? (colors.accent as string) : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {selected ? (
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: radius.xs,
                  backgroundColor: colors.textOnAccent as string,
                }}
              />
            ) : null}
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="bodyStrong">{label}</Text>
            {description ? (
              <Text variant="footnote" tone="secondary">
                {description}
              </Text>
            ) : null}
          </View>
        </View>
      </GlassCard>
    </PressableScale>
  );
}