import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  Avatar,
  Chip,
  GhostButton,
  IconButton,
  PrimaryButton,
  SegmentedControl,
  Text,
  TextField,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { useApp } from '../../lib/AppContext';
import { feedback } from '../../lib/feedback';
import { useToast } from '../../components/shell/Toast';
import { useTheme } from '../../lib/theme';
import { REFLECTION_MOODS, REFLECTION_TOPICS } from '../../lib/reflectionFeed';
import { GlassCard } from '@isangha/ui';

const PROMPTS = [
  "Today I'm grateful for…",
  'Something that helped me…',
  "I'm finding it hard to…",
];

type Mode = 'reflection' | 'poll';

export default function CreateFeed() {
  const router = useRouter();
  const { addFeedPost, displayName } = useApp();
  const { show: showToast } = useToast();
  const { colors } = useTheme();
  const [mode, setMode] = useState<Mode>('reflection');
  const [body, setBody] = useState('');
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [mood, setMood] = useState<string | undefined>();
  const [topic, setTopic] = useState<string | undefined>();
  const [photoAttached, setPhotoAttached] = useState(false);
  const [voiceSec, setVoiceSec] = useState(0);
  const [recording, setRecording] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const toggleRecording = () => {
    // Voice seam: timer/duration real; recorder (expo-audio) plugs in Phase C dev build.
    if (recording) { setRecording(false); if (timer.current) clearInterval(timer.current); }
    else { setVoiceSec(0); setRecording(true); timer.current = setInterval(() => setVoiceSec((v) => Math.min(v + 1, 120)), 1000); }
  };

  const dirty = useMemo(() => {
    if (mode === 'reflection') return body.trim().length > 0 || photoAttached || voiceSec > 0;
    return question.trim().length > 0 || options.some((o) => o.trim().length > 0);
  }, [body, mode, options, question, photoAttached, voiceSec]);

  const valid = useMemo(() => {
    if (mode === 'reflection') return body.trim().length >= 3 || voiceSec >= 2;
    const opts = options.map((o) => o.trim()).filter(Boolean);
    return question.trim().length >= 3 && opts.length >= 2;
  }, [body, mode, options, question, voiceSec]);

  const cancel = () => {
    if (dirty) setDiscardOpen(true);
    else router.back();
  };

  const submit = () => {
    if (!valid) return;
    if (mode === 'reflection') {
      addFeedPost(body.trim() || 'A voice reflection', {
        type: photoAttached ? 'image' : 'text', mood, topic,
        // Photo seam: picker uri replaces this marker in Phase C; cover art renders meanwhile.
        photoUri: photoAttached ? 'seam://photo-attached' : undefined,
        voiceUri: voiceSec ? 'seam://voice-note' : undefined,
        voiceDurationSec: voiceSec || undefined,
      });
    } else {
      const pollOptions = options.map((o) => o.trim()).filter(Boolean);
      addFeedPost(question.trim(), { type: 'poll', pollOptions });
    }
    feedback('bloom');
    showToast({ title: 'Shared with your sangha — thank you' });
    router.back();
  };

  const insertPrompt = (prompt: string) => {
    if (!body.trim()) setBody(prompt);
    else setBody(`${body.trim()}\n${prompt}`);
  };

  return (
  <>
    <Screen
      title="New post"
      back={false}
      headerLeft={<GhostButton testID="reflection-cancel" title="Cancel" size="sm" onPress={cancel} />}
      headerRight={<PrimaryButton testID="reflection-post" title="Post" size="sm" disabled={!valid} onPress={submit} />}
      keyboardAware
    >
      <SegmentedControl
        testID="reflection-type"
        options={[
          { value: 'reflection' as const, label: 'Reflection' },
          { value: 'poll' as const, label: 'Poll' },
        ]}
        value={mode}
        onChange={setMode}
        accessibilityLabel="Post type"
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={displayName} size="sm" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="bodyStrong">{displayName}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="people-outline" size={14} color={colors.textTertiary as string} />
            <Text variant="footnote" tone="tertiary">
              Shared with your sangha
            </Text>
          </View>
        </View>
      </View>
      {mode === 'reflection' ? (
        <>
          <TextField
            testID="reflection-body-input"
            hideLabel
            label="Your post"
            multiline
            minRows={6}
            maxLength={500}
            showCount
            autoFocus
            placeholder="What's on your heart today?"
            value={body}
            onChangeText={setBody}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {PROMPTS.map((p) => (
              <Chip key={p} label={p} variant="filter" onPress={() => insertPrompt(p)} />
            ))}
          </View>
          <Text variant="label">How does it feel?</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {REFLECTION_MOODS.map((m) => (
              <Chip key={m} label={m} variant="choice" selected={mood === m} onPress={() => setMood(mood === m ? undefined : m)} />
            ))}
          </View>
          <Text variant="label">Topic</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {REFLECTION_TOPICS.map((t) => (
              <Chip key={t} label={t} variant="choice" selected={topic === t} onPress={() => setTopic(topic === t ? undefined : t)} />
            ))}
          </View>
          <GlassCard compact>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Chip label={photoAttached ? 'Photo attached' : 'Add photo'} icon="image-outline" variant="choice" selected={photoAttached} onPress={() => setPhotoAttached(!photoAttached)} />
              <Chip label={recording ? `Recording ${voiceSec}s — tap to stop` : voiceSec ? `Voice note ${voiceSec}s — redo` : 'Record voice'} icon="mic-outline" variant="choice" selected={recording || voiceSec > 0} onPress={toggleRecording} />
              {voiceSec > 0 && !recording ? <Chip label="Remove voice" icon="close" variant="choice" onPress={() => setVoiceSec(0)} /> : null}
            </View>
            <Text variant="footnote" tone="tertiary">Photo and voice attach here; full capture arrives with the dev build.</Text>
          </GlassCard>
        </>
      ) : (
        <View style={{ gap: 12 }}>
          <TextField testID="reflection-question-input" label="Question" maxLength={120} value={question} onChangeText={setQuestion} />
          {options.map((opt, i) => (
            <View key={`opt-${i}`} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <TextField
                  label={`Option ${i + 1}`}
                  value={opt}
                  onChangeText={(t) => {
                    const next = [...options];
                    next[i] = t;
                    setOptions(next);
                  }}
                />
              </View>
              {i >= 2 ? (
                <IconButton
                  icon="close"
                  variant="ghost"
                  size={32}
                  accessibilityLabel={`Remove option ${i + 1}`}
                  onPress={() => setOptions(options.filter((_, j) => j !== i))}
                />
              ) : null}
            </View>
          ))}
          {options.length < 4 ? (
            <GhostButton title="Add option" size="sm" onPress={() => setOptions([...options, ''])}
            />
          ) : null}
          <Text variant="footnote" tone="tertiary">
            Polls stay open for 3 days. There is no winning answer — only what helps.
          </Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="heart-outline" size={14} color={colors.textTertiary as string} />
        <Text variant="footnote" tone="tertiary">
          Share what is true and kind. Everyone in iSangha can read this, free as always.
        </Text>
      </View>
    </Screen>
    <ConfirmSheet
      visible={discardOpen}
      title="Discard this post?"
      confirmLabel="Discard"
      cancelLabel="Keep writing"
      tone="danger"
      onConfirm={() => {
        setDiscardOpen(false);
        router.back();
      }}
      onCancel={() => setDiscardOpen(false)}
    />
  </>
  );
}