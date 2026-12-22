import { useState } from 'react';
import { View } from 'react-native';
import {
  GhostButton,
  IconButton,
  ListGroup,
  ListRow,
  PrimaryButton,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { JourneyConsentCard } from '../../components/product/ProductHeadCards';

export default function CoachMemoryScreen() {
  const toast = useToast();
  const { coachMemory, deleteCoachMemory, forgetAllCoachMemory } = useApp();
  const [forgetOpen, setForgetOpen] = useState(false);

  const sorted = coachMemory
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <Screen entrance
        title="Coach memory"
        subtitle="Gentle notes Coach keeps — you can delete any time"
        back
        footer={
          sorted.length > 0 ? (
            <PrimaryButton
              title="Forget everything"
              tone="danger"
              fullWidth
              onPress={() => setForgetOpen(true)}
            />
          ) : undefined
        }
      >
        <View style={{ gap: 16 }}>
          <JourneyConsentCard />
        {sorted.length === 0 ? (
          <EmptyState
            illustration="coach"
            title="Nothing remembered"
            body="Check-ins and chats can leave soft notes here. They’re only on this device, and you can clear them anytime."
          />
        ) : (
          <View style={{ gap: 16 }}>
            <ListGroup footer="These stay on this device. Deleting a note won’t undo past chat messages.">
              {sorted.map((fact) => (
                <ListRow
                  key={fact.id}
                  title={fact.text}
                  subtitle={
                    fact.source === 'seed'
                      ? 'Sample'
                      : fact.source === 'checkin'
                        ? 'From a check-in'
                        : 'From chat'
                  }
                  leading="leaf-outline"
                  trailing={
                    <IconButton
                      icon="trash-outline"
                      variant="ghost"
                      size={32}
                      accessibilityLabel={`Delete ${fact.text}`}
                      onPress={() => {
                        deleteCoachMemory(fact.id);
                        toast.show({ title: 'Note removed', tone: 'neutral' });
                      }}
                    />
                  }
                />
              ))}
            </ListGroup>
            <GhostButton title="Forget everything" onPress={() => setForgetOpen(true)} />
          </View>
        )}
        </View>
      </Screen>

      <ConfirmSheet
        visible={forgetOpen}
        title="Forget everything?"
        message="Coach will clear all remembered notes on this device. Chat history stays until you choose to reset it."
        confirmLabel="Forget everything"
        cancelLabel="Keep notes"
        tone="danger"
        onConfirm={() => {
          forgetAllCoachMemory();
          setForgetOpen(false);
          toast.show({ title: 'Memory cleared', tone: 'neutral' });
        }}
        onCancel={() => setForgetOpen(false)}
      />
    </>
  );
}
