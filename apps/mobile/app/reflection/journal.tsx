import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, GlassCard, IconButton, PrimaryButton, Text, TextField } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/shell/Toast';
import { REFLECTION_MOODS, REFLECTION_TOPICS, type ReflectionMood, type ReflectionTopic } from '../../lib/reflectionFeed';
import {
  addJournalEntry, deleteJournalEntry, journalStats, listJournal, promptsForTopic, type JournalEntry,
} from '../../lib/reflectionJournal';
import { enqueue, isOnline } from '../../lib/offline';
import Animated from 'react-native-reanimated';
import { entrance, exit, layoutTransition } from '../../lib/motion';
import { SwipeableRow } from '../../components/motion/SwipeableRow';
import { useTheme } from '../../lib/theme';

/** Private journal — on this device only, shared only by explicit choice. */
export default function ReflectionJournalScreen() {
  const router = useRouter();
  const toast = useToast();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [text, setText] = useState('');
  const [mood, setMood] = useState<ReflectionMood | null>(null);
  const [topic, setTopic] = useState<ReflectionTopic | null>(null);
  const refresh = useCallback(() => { void listJournal().then(setEntries); }, []);
  useEffect(refresh, [refresh]);
  const { reduceMotion } = useTheme();
  const stats = journalStats(entries);
  const prompt = promptsForTopic(topic)[0];

  const save = async () => {
    const entry = await addJournalEntry({ text, mood, topic });
    if (!entry) return;
    setText(''); refresh();
    if (!isOnline()) await enqueue('reflection', { journalId: entry.id });
    toast.show({ title: 'Kept safe, just for you', tone: 'success' });
  };

  return (
    <Screen entrance title="Private journal" subtitle="Only on this device — share only if you choose" back>
      <View style={{ gap: 16 }}>
        <GlassCard padding={16} radius="xl">
          <View style={{ gap: 12 }}>
            <Text variant="overline" tone="accent">A gentle prompt</Text>
            <Text variant="title3">{prompt.text}</Text>
            <TextField label="Write freely — nobody sees this" value={text} onChangeText={setText} multiline />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {REFLECTION_MOODS.map((m) => (
                <Chip key={m} label={m} selected={mood === m} onPress={() => setMood(mood === m ? null : m)} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {REFLECTION_TOPICS.map((t) => (
                <Chip key={t} label={t} selected={topic === t} onPress={() => setTopic(topic === t ? null : t)} />
              ))}
            </View>
            <PrimaryButton title="Keep this reflection" fullWidth disabled={!text.trim()} onPress={() => void save()} />
          </View>
        </GlassCard>

        {entries.length === 0 ? (
          <EmptyState illustration="coach" title="Nothing here yet" body="Your first reflection can be one honest sentence. No streak, no score — just yours." />
        ) : (
          <>
            <Text variant="footnote" tone="secondary">
              {stats.total} reflection{stats.total === 1 ? '' : 's'} kept{stats.topMood ? ` · often feeling ${stats.topMood.toLowerCase()}` : ''}
            </Text>
            {entries.map((e, i) => (
              <Animated.View key={e.id} entering={entrance(i, reduceMotion)} exiting={exit(reduceMotion)} layout={layoutTransition(reduceMotion)}>
              <SwipeableRow right={{ label: 'Delete', onAction: () => { void deleteJournalEntry(e.id).then(refresh); } }}>
              <GlassCard padding={16} radius="xl">
                <View style={{ gap: 8 }}>
                  <Text variant="body">{e.text}</Text>
                  <Text variant="footnote" tone="secondary">
                    {[e.mood, e.topic, new Date(e.createdAt).toLocaleDateString()].filter(Boolean).join(' · ')}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <Chip label={e.sharedPostId ? 'Shared with care' : 'Share to a topic feed'}
                      onPress={() => { if (!e.sharedPostId) router.push('/feeds/create'); }} />
                    <IconButton icon="trash-outline" variant="ghost" size={40} accessibilityLabel="Delete reflection"
                      onPress={() => { void deleteJournalEntry(e.id).then(refresh); }} />
                  </View>
                </View>
              </GlassCard>
              </SwipeableRow>
              </Animated.View>
            ))}
          </>
        )}
      </View>
    </Screen>
  );
}
