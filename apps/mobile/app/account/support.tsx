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
              <PrimaryButton title="Monthly pledge recorded — thank you" size="lg" fullWidth disabled />
            ) : (
              <PrimaryButton
                title="Pledge $0.99/month (preview)"
                size="lg"
                fullWidth
                onPress={() => setConfirmOpen(true)}
              />
            )}
            <GhostButton title="Not now — free is complete" onPress={() => router.back()} />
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
            Free is complete, always. If iSangha has helped you and you'd like to help keep the doors open for others, a small monthly gift is one way — never an obligation.
          </Text>
        </GlassCard>

        <ListGroup title="Where support would go (preview example)">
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
          Giving unlocks nothing, shows no badge and changes nothing about your access — free
          stays complete. Payments are not live yet, so this is a preview: confirming records a
          pledge only, and no payment is taken.
        </Text>
      </Screen>

      <ConfirmSheet
        visible={confirmOpen}
        title="Record a monthly pledge?"
        message="Preview only: this records a $0.99/month pledge and takes no payment. Nothing unlocks and nothing is owed — when payments open, we will ask you to confirm again first."
        confirmLabel="Record pledge — no payment yet"
        cancelLabel="Not now"
        onConfirm={() => {
          setConfirmOpen(false);
          setSupporterMock(true);
          toast.show({ title: 'Thank you, truly — pledge recorded, no payment taken', tone: 'success' });
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
