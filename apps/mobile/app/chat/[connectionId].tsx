import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BottomSheet,
  GhostButton,
  IconButton,
  ListGroup,
  ListRow,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { CURRENT_USER_ID } from '../../lib/seed';
import { AnimatedChatComposer } from '../../components/chat/AnimatedChatComposer';
import { ChatMessageBubble } from '../../components/chat/ChatMessageBubble';
import { ConsentGateCard } from '../../components/vision/VisionCards';
import { consentGateState } from '../../lib/vision';

export default function ChatScreen() {
  const router = useRouter();
  const { connectionId } = useLocalSearchParams<{ connectionId: string }>();
  const toast = useToast();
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

  const gateState = connection
    ? consentGateState({
        sharedRoom: Boolean(connection.sharedSessionId),
        youOpened: Boolean((connection as any).youOpened),
        peerOpened: Boolean((connection as any).peerOpened),
      })
    : 'locked-no-room';

  if (!connection || !peer) {
    return (
      <Screen title="Chat" back>
        <EmptyState
          illustration="error"
          title="We couldn't find this conversation"
          body="It may have been closed. Your other connections are still here."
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
          <AnimatedChatComposer
            value={draft}
            onChangeText={setDraft}
            onSend={send}
            placeholder="Write kindly…"
          />
        }
      >
        <ConsentGateCard state={gateState} peerName={peer.name} index={0} />
        {messages.length === 0 ? (
          <View style={{ paddingVertical: 24, gap: 8 }}>
            <Text variant="callout" tone="secondary" align="center">
              Say hello to {peer.name.split(' ')[0]} when you're ready. No rush to reply, either way.
            </Text>
          </View>
        ) : (
          <ScrollView
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ gap: 10, paddingVertical: 8 }}
          >
            {messages.map((m) => (
              <ChatMessageBubble key={m.id} mine={m.fromUserId === CURRENT_USER_ID}>
                {m.body}
              </ChatMessageBubble>
            ))}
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
            title="Report a concern"
            leading="flag-outline"
            onPress={() => {
              setMenuOpen(false);
              toast.show({ title: 'Thank you — your report is private', tone: 'neutral' });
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
        message="You won't see each other or be able to message. Choose whatever helps you feel safe."
        confirmLabel="Block"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={() => {
          if (peerId) blockUser(peerId);
          setBlockOpen(false);
          toast.show({ title: 'Blocked — take care', tone: 'neutral' });
          router.replace('/account/connections');
        }}
        onCancel={() => setBlockOpen(false)}
      />

      <ConfirmSheet
        visible={unmatchOpen}
        title={`Unmatch ${peer.name}?`}
        message="This conversation will close. You would only reconnect after meeting in a room and both choosing to open it again."
        confirmLabel="Unmatch"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={() => {
          unmatchConnection(connection.id);
          setUnmatchOpen(false);
          toast.show({ title: 'Conversation closed', tone: 'neutral' });
          router.replace('/account/connections');
        }}
        onCancel={() => setUnmatchOpen(false)}
      />
    </>
  );
}
