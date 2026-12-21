import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  Badge,
  Banner,
  BottomSheet,
  GhostButton,
  GlassCard,
  ListGroup,
  ListRow,
  PrimaryButton,
  Text,
  haptic,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { Illustration } from '../../components/ui/Illustration';
import { VerificationSteps } from '../../components/account/VerificationSteps';
import { useApp } from '../../lib/AppContext';
import { useToast } from '../../components/shell/Toast';
import { useTheme } from '../../lib/theme';

export default function VerifyIdentityScreen() {
  const router = useRouter();
  const { verificationStatus, startVerification } = useApp();
  const { show: showToast } = useToast();
  const { colors } = useTheme();
  const [sheetOpen, setSheetOpen] = useState(false);
  const hailedVerified = useRef(false);

  useEffect(() => {
    if (verificationStatus === 'verified' && !hailedVerified.current) {
      hailedVerified.current = true;
      haptic('success');
    }
  }, [verificationStatus]);

  const chooseSource = () => {
    startVerification();
    setSheetOpen(false);
    showToast({ title: 'ID received' });
  };

  if (verificationStatus === 'pending') {
    return (
      <Screen title="Identity verification" back>
        <Banner tone="info" title="We're reviewing your ID" message="This usually takes a few minutes. We'll let you know." />
        <VerificationSteps status="pending" />
      </Screen>
    );
  }

  if (verificationStatus === 'verified') {
    return (
      <Screen
        title="Identity verification"
        back
        footer={
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <GhostButton title="Done" style={{ flex: 1 }} onPress={() => router.back()} />
            <PrimaryButton title="Create a room" style={{ flex: 1 }} onPress={() => router.push('/rooms/create')} />
          </View>
        }
      >
        <VerificationSteps status="verified" />
        <View style={{ alignItems: 'center', gap: 16, marginTop: 8 }}>
          <Illustration name="verify" size={120} />
          <Text variant="title2" align="center">
            You&apos;re verified
          </Text>
          <Text variant="callout" tone="secondary" align="center">
            Thanks for helping keep iSangha safe. You can now host rooms.
          </Text>
          <Badge label="Verified" tone="success" />
        </View>
      </Screen>
    );
  }

  return (
    <>
      <Screen
        title="Identity verification"
        back
        footer={
          <PrimaryButton title="Start verification" fullWidth onPress={() => setSheetOpen(true)} />
        }
      >
        <GlassCard>
          <View style={{ alignItems: 'center', gap: 16 }}>
            <Illustration name="verify" size={120} />
            <Text variant="title2" align="center">
              Keep the community safe
            </Text>
            <Text variant="callout" tone="secondary" align="center">
              Verified members can host rooms. Your ID is checked once and never shown to other members.
            </Text>
          </View>
        </GlassCard>
        <VerificationSteps status="not_started" />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.textTertiary as string} />
          <Text variant="footnote" tone="tertiary">
            Your ID is encrypted and only used for verification.
          </Text>
        </View>
      </Screen>
      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="Add your ID">
        <ListGroup>
          <ListRow title="Take a photo" leading="camera-outline" onPress={chooseSource} />
          <ListRow title="Choose from library" leading="image-outline" onPress={chooseSource} />
        </ListGroup>
      </BottomSheet>
    </>
  );
}