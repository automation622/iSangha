import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BottomSheet,
  GhostButton,
  IconButton,
  ListGroup,
  ListRow,
  PrimaryButton,
  Text,
  TextField,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { CURRENT_USER_ID } from '../../lib/seed';
import { useTheme } from '../../lib/theme';

export default function ChatScreen() {
  const router = useRouter();
  const { connectionId } = useLocalSearchParams<{ connectionId: string }>();
  const toast = useToast();
  const { colors, radius } = useTheme();
  const {
    connections,
    chatMessages,
    sendChatMessage,
    blockUser,
    unmatchConnection,
    getUser,
  } = useApp();

  const [draft, setDraft] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [unmatchOpen, setUnmatchOpen] = useState(false);

  const connection = connections.find((c) => c.id === connectionId);
  const peerId = connection
    ? connection.userIds.find((id) => id !== CURRENT_USER_ID) ?? connection.userIds[1]
    : null;
  const peer = peerId ? getUser(peerId) : null;

  const messages = useMemo(
    () =>
      chatMessages
        .filter((m) => m.connectionId === connectionId)
        .slice()
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [chatMessages, connectionId],
  );

  if (!connection || !peer) {
    return (
      <Screen title="Chat" back>
        <EmptyState
          illustration="error"
          title="Conversation not found"
          body="This connection may have been removed."
          actionLabel="Connections"
          onAction={() => router.replace('/account/connections')}
        />
      </Screen>
    );
  }

  const send = () => {
    sendChatMessage(connection.id, draft);
    setDraft('');
  };

  return (
    <>
      <Screen
        title={peer.name}
        header="compact"
        back
        keyboardAware
        headerRight={
          <IconButton
            icon="ellipsis-horizontal"
            variant="ghost"
            accessibilityLabel="Conversation options"
            onPress={() => setMenuOpen(true)}
          />
        }
        footer={
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', flex: 1 }}>
            <View style={{ flex: 1 }}>
              <TextField
                label="Message"
                hideLabel
                placeholder="Write a message"
                value={draft}
                onChangeText={setDraft}
                maxLength={1000}
              />
            </View>
            <PrimaryButton title="Send" size="md" disabled={!draft.trim()} onPress={send} />
          </View>
        }
      >
        {messages.length === 0 ? (
          <View style={{ paddingVertical: 24, gap: 8 }}>
            <Text variant="callout" tone="secondary" align="center">
              Say hello to {peer.name.split(' ')[0]}. Keep it kind and brief.
            </Text>
          </View>
        ) : (
          <ScrollView
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ gap: 10, paddingVertical: 8 }}
          >
            {messages.map((m) => {
              const mine = m.fromUserId === CURRENT_USER_ID;
              return (
                <View
                  key={m.id}
                  style={{
                    alignSelf: mine ? 'flex-end' : 'flex-start',
                    maxWidth: '82%',
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: radius.lg,
                    backgroundColor: mine
                      ? (colors.accentSoft as string)
                      : (colors.glassFillStrong as string),
                    borderWidth: 1,
                    borderColor: mine ? (colors.accent as string) : (colors.separator as string),
                  }}
                >
                  <Text variant="body">{m.body}</Text>
                </View>
              );
            })}
          </ScrollView>
        )}
      </Screen>

      <BottomSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={peer.name}
      >
        <ListGroup>
          <ListRow
            title="Report"
            leading="flag-outline"
            onPress={() => {
              setMenuOpen(false);
              toast.show({ title: 'Report filed — private', tone: 'neutral' });
            }}
          />
          <ListRow
            title="Block"
            leading="hand-left-outline"
            destructive
            onPress={() => {
              setMenuOpen(false);
              setBlockOpen(true);
            }}
          />
          <ListRow
            title="Unmatch"
            leading="close-circle-outline"
            destructive
            onPress={() => {
              setMenuOpen(false);
              setUnmatchOpen(true);
            }}
          />
        </ListGroup>
        <GhostButton title="Cancel" onPress={() => setMenuOpen(false)} />
      </BottomSheet>

      <ConfirmSheet
        visible={blockOpen}
        title={`Block ${peer.name}?`}
        message="You won't see each other or be able to message."
        confirmLabel="Block"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={() => {
          if (peerId) blockUser(peerId);
          setBlockOpen(false);
          toast.show({ title: 'Blocked', tone: 'neutral' });
          router.replace('/account/connections');
        }}
        onCancel={() => setBlockOpen(false)}
      />

      <ConfirmSheet
        visible={unmatchOpen}
        title={`Unmatch ${peer.name}?`}
        message="This conversation will be removed. You can reconnect only after another mutual opt-in."
        confirmLabel="Unmatch"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={() => {
          unmatchConnection(connection.id);
          setUnmatchOpen(false);
          toast.show({ title: 'Unmatched', tone: 'neutral' });
          router.replace('/account/connections');
        }}
        onCancel={() => setUnmatchOpen(false)}
      />
    </>
  );
}
