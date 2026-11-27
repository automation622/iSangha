import { Text } from 'react-native';
import { PrimaryButton, SecondaryButton } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import { useTheme } from '../../lib/theme';

export default function VerifyIdentityScreen() {
  const { colors, fontSize } = useTheme();

  return (
    <Screen title="Identity verification" subtitle="Stub for Atin review" showSos={false}>
      <EmptyState
        title="Verify with a photo ID"
        body="Production will integrate a third-party verifier. For the mock app, tap simulate approval."
        actionLabel="Simulate approved"
        onAction={() => {}}
      />
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, fontSize: fontSize.bodySmall, marginTop: 16 }}>
        Status: Not started · Required before hosting paid rooms (future).
      </Text>
      <SecondaryButton title="Upload ID (mock)" onPress={() => {}} />
    </Screen>
  );
}