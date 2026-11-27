import { useMemo, useState } from 'react';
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
import { useToast } from '../../components/shell/Toast';
import { useTheme } from '../../lib/theme';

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

  const dirty = useMemo(() => {
    if (mode === 'reflection') return body.trim().length > 0;
    return question.trim().length > 0 || options.some((o) => o.trim().length > 0);
  }, [body, mode, options, question]);

  const valid = useMemo(() => {
    if (mode === 'reflection') return body.trim().length >= 3;
    const opts = options.map((o) => o.trim()).filter(Boolean);
    return question.trim().length >= 3 && opts.length >= 2;
  }, [body, mode, options, question]);

  const cancel = () => {
    if (dirty) setDiscardOpen(true);
    else router.back();
  };

  const submit = () => {
    if (!valid) return;
    if (mode === 'reflection') {
      addFeedPost(body.trim());
    } else {
      const pollOptions = options.map((o) => o.trim()).filter(Boolean);
      addFeedPost(question.trim(), { type: 'poll', pollOptions });
    }
    showToast({ title: 'Shared with the community' });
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
      headerLeft={<GhostButton title="Cancel" size="sm" onPress={cancel} />}
      headerRight={<PrimaryButton title="Post" size="sm" disabled={!valid} onPress={submit} />}
      keyboardAware
    >
      <SegmentedControl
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
              Visible to the community
            </Text>
          </View>
        </View>
      </View>
      {mode === 'reflection' ? (
        <>
          <TextField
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
        </>
      ) : (
        <View style={{ gap: 12 }}>
          <TextField label="Question" maxLength={120} value={question} onChangeText={setQuestion} />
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
            Polls stay open for 3 days.
          </Text>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Ionicons name="heart-outline" size={14} color={colors.textTertiary as string} />
        <Text variant="footnote" tone="tertiary">
          Be gentle. Posts are visible to everyone in iSangha.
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