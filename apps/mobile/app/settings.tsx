import { Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PrimaryButton, SecondaryButton } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { useTheme, type ThemeMode } from '../lib/theme';
import { useApp } from '../lib/AppContext';

export default function Settings() {
  const router = useRouter();
  const { colors, fontSize, spacing, mode, setMode, resolved } = useTheme();
  const { loadDemoDataset, resetJourney, useDemoDataset } = useApp();

  return (
    <Screen title="Settings" subtitle="Mock tester controls included" showSos={false}>
      <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.textPrimary }}>Demo data</Text>
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, marginBottom: spacing.sm }}>
        Load rich sample stats for Home and Account, or reset the full onboarding journey.
      </Text>
      <PrimaryButton title="Load sample sangha data" onPress={loadDemoDataset} />
      {useDemoDataset ? (
        <Text style={{ fontFamily: 'Barlow_500Medium', color: colors.karmaPositive, fontSize: fontSize.bodySmall }}>
          Sample data active
        </Text>
      ) : null}
      <SecondaryButton
        title="Reset to splash"
        onPress={async () => {
          await resetJourney();
          router.replace('/onboarding/splash');
        }}
      />

      <Row label="Push notifications (mock)" colors={colors} />
      <Row label="Practice reminders (mock)" colors={colors} />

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
            paddingVertical: 12,
          }}
        >
          {m === 'system' ? `System (currently ${resolved})` : m.charAt(0).toUpperCase() + m.slice(1)}
        </Text>
      ))}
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