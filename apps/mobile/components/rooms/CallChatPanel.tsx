import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface, Text } from '@isangha/ui';
import type { LiveChatMessage } from '../../lib/liveRoom';
import { useTheme } from '../../lib/theme';
import { feedback } from '../../lib/feedback';

type Props = {
  messages: LiveChatMessage[];
  currentUserId: string;
  onSend: (body: string) => void;
  onClose: () => void;
};

/**
 * In-room chat panel. Slides over the lower half of the call so tiles
 * stay visible above it. AI moderation note is always present —
 * people should know the circle is protected, not surveilled secretly.
 */
export function CallChatPanel({ messages, currentUserId, onSend, onClose }: Props) {
  const { immersive, radius } = useTheme();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<{ scrollToEnd: (opts: { animated: boolean }) => void } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    return () => clearTimeout(t);
  }, [messages.length]);

  const submit = () => {
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    feedback('send');
    onSend(body);
  };

  return (
    <View
      style={{ position: 'absolute', left: 12, right: 12, bottom: 104, maxHeight: '46%', zIndex: 7 }}
      accessibilityLabel="Room chat"
    >
      <GlassSurface level="chrome" blur={false} radius="xl" padding={0} highlight>
        <View style={{ padding: 14, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Ionicons name="chatbubbles-outline" size={18} color={immersive.text as string} />
            <Text variant="headline" style={{ color: immersive.text as string, flex: 1 }}>
              Room chat
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close room chat"
              hitSlop={10}
              style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="chevron-down" size={20} color={immersive.textSecondary as string} />
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
            <Ionicons name="shield-checkmark-outline" size={14} color={immersive.textSecondary as string} />
            <Text variant="caption" style={{ color: immersive.textSecondary as string, flex: 1 }}>
              AI safety checks help keep this chat kind. Harmful messages may be held, and repeated harm can mean leaving the room.
            </Text>
          </View>
          <ScrollView
            ref={scrollRef as never}
            style={{ maxHeight: 220 }}
            contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
            showsVerticalScrollIndicator={false}
          >
            {messages.length === 0 ? (
              <Text variant="callout" style={{ color: immersive.textSecondary as string }}>
                Say hello, or share what brought you here today. Listening is welcome too.
              </Text>
            ) : (
              messages.map((m) => {
                const mine = m.authorId === currentUserId;
                return (
                  <View
                    key={m.id}
                    style={{
                      alignSelf: mine ? 'flex-end' : 'flex-start',
                      maxWidth: '86%',
                      borderRadius: radius.lg,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      backgroundColor: m.flagged
                        ? 'rgba(242,212,146,0.18)'
                        : mine
                          ? 'rgba(61,107,224,0.55)'
                          : 'rgba(255,255,255,0.10)',
                    }}
                  >
                    {!mine ? (
                      <Text variant="caption" style={{ color: immersive.textSecondary as string }}>
                        {m.authorName}
                      </Text>
                    ) : null}
                    <Text
                      variant="callout"
                      style={{ color: m.flagged ? '#F2D492' : (immersive.text as string) }}
                    >
                      {m.flagged ? 'Held by our AI safety check — could you say it more kindly?' : m.body}
                    </Text>
                  </View>
                );
              })
            )}
          </ScrollView>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Message the circle…"
              placeholderTextColor={immersive.textSecondary as string}
              accessibilityLabel="Message the circle"
              returnKeyType="send"
              onSubmitEditing={submit}
              maxLength={500}
              style={{
                flex: 1,
                minHeight: 44,
                borderRadius: 22,
                paddingHorizontal: 16,
                color: immersive.text as string,
                backgroundColor: 'rgba(255,255,255,0.10)',
                fontSize: 16,
              }}
            />
            <Pressable
              onPress={submit}
              disabled={!draft.trim()}
              accessibilityRole="button"
              accessibilityLabel="Send message"
              accessibilityState={{ disabled: !draft.trim() }}
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: draft.trim() ? '#3D6BE0' : 'rgba(255,255,255,0.14)',
              }}
            >
              <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </View>
      </GlassSurface>
    </View>
  );
}
