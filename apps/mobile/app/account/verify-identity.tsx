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
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { Illustration } from '../../components/ui/Illustration';
import { VerificationSteps } from '../../components/account/VerificationSteps';
import { useApp } from '../../lib/AppContext';
import { useToast } from '../../components/shell/Toast';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';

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
      feedback('success');
    }
  }, [verificationStatus]);

  const chooseSource = () => {
    startVerification();
    setSheetOpen(false);
    showToast({ title: 'Preview only — no ID was taken, uploaded or checked' });
  };

  if (verificationStatus === 'pending') {
    return (
      <Screen title="Identity verification" back>
        <Banner tone="info" title="Preview review" message="No ID was uploaded or checked. Real verification is not connected yet — nothing about your access changes." />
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
            Preview complete
          </Text>
          <Text variant="callout" tone="secondary" align="center">
            Honestly: this preview does not verify your identity, and real ID checking is not connected yet.
          </Text>
          <Badge label="Preview only" tone="neutral" />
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
          <PrimaryButton title="Preview verification" fullWidth onPress={() => setSheetOpen(true)} />
        }
      >
        <GlassCard>
          <View style={{ alignItems: 'center', gap: 16 }}>
            <Illustration name="verify" size={120} />
            <Text variant="title2" align="center">
              Help everyone feel safe here
            </Text>
            <Text variant="callout" tone="secondary" align="center">
              This is a preview flow only. No photo is taken, uploaded or checked in this build, and you are welcome here either way.
            </Text>
          </View>
        </GlassCard>
        <VerificationSteps status="not_started" />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.textTertiary as string} />
          <Text variant="footnote" tone="tertiary">
            Nothing leaves this device in this preview.
          </Text>
        </View>
      </Screen>
      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} title="Add your ID (preview)">
        <ListGroup>
          <ListRow title="Preview: take a photo" leading="camera-outline" onPress={chooseSource} />
          <ListRow title="Preview: choose from library" leading="image-outline" onPress={chooseSource} />
        </ListGroup>
      </BottomSheet>
    </>
  );
}