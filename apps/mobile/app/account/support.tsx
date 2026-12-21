import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  GhostButton,
  GlassCard,
  ListGroup,
  ListRow,
  PrimaryButton,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';

const RUNNING_COSTS = [
  { id: 'hosting', title: 'Hosting', value: '$0.42' },
  { id: 'livekit', title: 'LiveKit minutes', value: '$0.31' },
  { id: 'support', title: 'Support tools', value: '$0.18' },
] as const;

export default function SupportISanghaScreen() {
  const router = useRouter();
  const toast = useToast();
  const { isSupporter, setSupporterMock } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <Screen entrance
        title="Support iSangha"
        header="large"
        back
        footer={
          <View style={{ gap: 8 }}>
            {isSupporter ? (
              <PrimaryButton title="You're supporting monthly" size="lg" fullWidth disabled />
            ) : (
              <PrimaryButton
                title="Support monthly"
                size="lg"
                fullWidth
                onPress={() => setConfirmOpen(true)}
              />
            )}
            <GhostButton title="Maybe later" onPress={() => router.back()} />
          </View>
        }
      >
        <GlassCard>
          {/* Split leading "i" so display fonts / first-letter styling cannot show "ISangha". */}
          <Text
            variant="title3"
            accessibilityLabel="iSangha is free"
            style={{ textTransform: 'none' }}
          >
            <Text variant="title3" style={{ textTransform: 'lowercase' }}>
              i
            </Text>
            Sangha is free
          </Text>
          <Text variant="callout" tone="secondary" style={{ marginTop: 8 }}>
            If it helps you, $0.99/month keeps it running.
          </Text>
        </GlassCard>

        <ListGroup title="Where support goes (mock)">
          {RUNNING_COSTS.map((row) => (
            <ListRow
              key={row.id}
              title={row.title}
              value={row.value}
              trailing="none"
              leading={
                row.id === 'hosting'
                  ? 'cloud-outline'
                  : row.id === 'livekit'
                    ? 'videocam-outline'
                    : 'construct-outline'
              }
            />
          ))}
        </ListGroup>

        <Text variant="footnote" tone="tertiary">
          Support unlocks nothing and shows no badge. Thank you for helping keep peer circles
          available.
        </Text>
      </Screen>

      <ConfirmSheet
        visible={confirmOpen}
        title="Support monthly?"
        message="Mock purchase of $0.99/month. Nothing else unlocks — this just helps keep iSangha running."
        confirmLabel="Confirm $0.99"
        cancelLabel="Cancel"
        onConfirm={() => {
          setConfirmOpen(false);
          setSupporterMock(true);
          toast.show({ title: 'Thank you for supporting iSangha', tone: 'success' });
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
