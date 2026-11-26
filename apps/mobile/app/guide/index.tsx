import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PrimaryButton, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { aiService, type GuideMessage } from '../../lib/aiClient';

export default function GuideChat() {
  const { moodToday, karmaBalance, soulSyncAnswers } = useApp();
  const { colors, fontSize, spacing } = useTheme();
  const [messages, setMessages] = useState<GuideMessage[]>([
    {
      role: 'assistant',
      content: 'Hi — tell me what you want to work on today, or ask for a room or practice.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput('');
    setMessages((m) => [...m, { role: 'user', content: userMsg }]);
    setLoading(true);
    const reply = await aiService.guideChat({
      messages: [...messages, { role: 'user', content: userMsg }],
      mood: moodToday ?? undefined,
      karmaSummary: `karma ${karmaBalance}; topics ${Object.values(soulSyncAnswers).join(', ')}`,
    });
    void Haptics.selectionAsync();
    setMessages((m) => [...m, { role: 'assistant', content: reply }]);
    setLoading(false);
  };

  return (
    <Screen title="Sangha guide" scroll={false}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.lg }}>
        {messages.map((m, i) => (
          <View
            key={i}
            style={[
              styles.bubble,
              {
                alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                backgroundColor: m.role === 'user' ? colors.actionPrimary : colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: 'Barlow_400Regular',
                color: m.role === 'user' ? '#fff' : colors.textPrimary,
                lineHeight: 20,
              }}
            >
              {m.content}
            </Text>
          </View>
        ))}
        <Text style={{ fontFamily: 'Barlow_400Regular', fontSize: fontSize.bodySmall, color: colors.textSecondary }}>
          Community reflection only — not medical or emergency advice.
        </Text>
      </ScrollView>
      <TextField
        label="Message"
        value={input}
        onChangeText={setInput}
        placeholder="Suggest a practice for stress..."
        multiline
      />
      <PrimaryButton title={loading ? 'Thinking…' : 'Send'} onPress={send} disabled={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '88%',
    padding: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
});