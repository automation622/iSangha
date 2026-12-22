import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import {
  AppBackground,
  GhostButton,
  PrimaryButton,
  SecondaryButton,
  Chip,
  SegmentedControl,
  TextField,
  Banner,
  Badge,
  ThemeProvider,
  useTheme,
  type ThemeMode,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useTheme as useAppTheme } from '../../lib/theme';
import * as format from '../../lib/format';

function GalleryBody({ solid }: { solid?: boolean }) {
  const appTheme = useAppTheme();
  const [mode, setMode] = useState<ThemeMode>(appTheme.mode);
  const inner = (
    <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 40 }}>
      <SegmentedControl
        accessibilityLabel="Theme"
        options={[
          { value: 'system', label: 'System' },
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
        ]}
        value={mode}
        onChange={(v) => {
          setMode(v);
          appTheme.setMode(v);
        }}
      />
      <PrimaryButton title="Primary" onPress={() => undefined} />
      <SecondaryButton title="Secondary" onPress={() => undefined} />
      <GhostButton title="Ghost" onPress={() => undefined} />
      <Chip label="Anxiety" selected onPress={() => undefined} />
      <TextField label="Sample field" value="Hello" onChangeText={() => undefined} />
      <Banner title="Info banner" message="Calm glass foundation gallery." />
      <Badge label="Verified" tone="success" />
      <View style={{ gap: 4 }}>
        <TextField label="Formats" value={format.formatGreeting('Arjun Mehta')} onChangeText={() => undefined} />
      </View>
    </ScrollView>
  );
  if (solid) {
    return (
      <ThemeProvider mode={mode} onModeChange={setMode} forceGlassMode="solid">
        <AppBackground />
        {inner}
      </ThemeProvider>
    );
  }
  return inner;
}

export default function UiGallery() {
  const [solid, setSolid] = useState(false);
  const { setMode, mode } = useAppTheme();
  return (
    <Screen title="Component gallery" header="compact" back showSos={false}>
      <SegmentedControl
        accessibilityLabel="Glass mode"
        options={[
          { value: 'blur', label: 'Blur' },
          { value: 'solid', label: 'Solid' },
        ]}
        value={solid ? 'solid' : 'blur'}
        onChange={(v) => setSolid(v === 'solid')}
      />
      {solid ? (
        <ThemeProvider mode={mode} onModeChange={setMode} forceGlassMode="solid">
          <GalleryBody />
        </ThemeProvider>
      ) : (
        <GalleryBody />
      )}
    </Screen>
  );
}