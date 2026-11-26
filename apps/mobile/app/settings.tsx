import { Switch, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { useTheme, type ThemeMode } from '../lib/theme';

export default function Settings() {
  const { colors, fontSize, spacing, mode, setMode, resolved } = useTheme();

  return (
    <Screen title="Settings" subtitle="Accessibility & appearance">
      <Row label="Push notifications" colors={colors} />
      <Row label="Practice reminders" colors={colors} />
      <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.textPrimary, marginTop: spacing.md }}>
        Appearance
      </Text>
      {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => (
        <Text
          key={m}
          onPress={() => setMode(m)}
          accessibilityRole="button"
          style={{
            fontFamily: mode === m ? 'Barlow_700Bold' : 'Barlow_500Medium',
            color: mode === m ? colors.actionPrimary : colors.textPrimary,
            minHeight: 48,
            textAlignVertical: 'center',
            paddingVertical: 12,
          }}
        >
          {m === 'system' ? `System (currently ${resolved})` : m.charAt(0).toUpperCase() + m.slice(1)}
        </Text>
      ))}
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.bodySmall, marginTop: spacing.md }}>
        Respects Reduce Motion and dynamic type via system settings. Primary controls use 48pt touch targets.
      </Text>
    </Screen>
  );
}

function Row({ label, colors }: { label: string; colors: { border: string; textPrimary: string } }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        minHeight: 48,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Text style={{ fontFamily: 'Barlow_500Medium', color: colors.textPrimary }}>{label}</Text>
      <Switch accessibilityLabel={label} />
    </View>
  );
}