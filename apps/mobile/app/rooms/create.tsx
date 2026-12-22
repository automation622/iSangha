import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Banner,
  Checkbox,
  Chip,
  GhostButton,
  ListRow,
  PrimaryButton,
  SectionHeader,
  SegmentedControl,
  TextField,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/shell/ConfirmSheet';
import { useToast } from '../../components/shell/Toast';
import { useApp } from '../../lib/AppContext';
import { saveLocal } from '../../lib/localStore';
import { APP_LANGUAGES } from '../../lib/vision';

const TOPICS = ['Anxiety', 'Stress', 'Grief', 'Loneliness', 'Burnout', 'Recovery', 'Parenting', 'Study'] as const;
const LENGTHS = [30, 45, 60, 90] as const;
const SEATS = [4, 6, 8, 12] as const;
const LANGS = APP_LANGUAGES.map((l) => l.label);

export default function CreateRoom() {
  const { title: titleParam } = useLocalSearchParams<{ title?: string }>();
  const router = useRouter();
  const toast = useToast();
  const { addRoom, startCall, verificationStatus } = useApp();

  const [title, setTitle] = useState(typeof titleParam === 'string' ? titleParam : '');
  const [description, setDescription] = useState('');
  const [topic, setTopic] = useState<string | null>(null);
  const [when, setWhen] = useState<'now' | 'later'>('now');
  const [dayChip, setDayChip] = useState('Today');
  const [timeChip, setTimeChip] = useState('Evening · 8:00 PM');
  const [repeat, setRepeat] = useState('Doesn\'t repeat');
  const [length, setLength] = useState(60);
  const [seats, setSeats] = useState(6);
  const [langs, setLangs] = useState<string[]>(['English']);
  const [approval, setApproval] = useState(false);
  const [mode, setMode] = useState<'video' | 'audio'>('video');
  const [local, setLocal] = useState(false);
  const [guidelines, setGuidelines] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);

  const dirty =
    title.length > 0 ||
    description.length > 0 ||
    topic != null ||
    when !== 'now' ||
    approval ||
    langs.length > 1;

  const scheduledAt = useMemo(() => {
    if (when === 'now') return undefined;
    if (dayChip === 'This weekend') return 'Sat, 8:00 PM';
    const timePart = timeChip.split('·')[1]?.trim() ?? '8:00 PM';
    return `${dayChip}, ${timePart}`;
  }, [when, dayChip, timeChip]);

  const recurrence = repeat === 'Weekly' ? 'weekly' : repeat === 'Weekdays' ? 'weekdays' : 'none';

  const valid =
    title.trim().length >= 3 &&
    topic != null &&
    (when === 'now' || (dayChip && timeChip)) &&
    guidelines &&
    langs.length > 0 &&
    verificationStatus === 'verified';

  const onSubmit = () => {
    if (!valid) return;
    const id = addRoom({
      title: title.trim(),
      description: description.trim() || undefined,
      category: topic!,
      isLive: when === 'now',
      isLocked: approval,
      scheduledAt,
      tags: [topic!],
      languages: langs,
      durationMinutes: length,
      capacity: seats,
      recurrence,
    });
    saveLocal(`room-extra-${id}`, { mode, local });
    toast.show({ title: 'Your circle is ready — thank you for hosting', tone: 'success' });
    if (when === 'now') {
      startCall(id, true);
      router.replace(`/rooms/call?roomId=${id}&role=host&cam=off`);
    } else {
      router.replace('/rooms/my?tab=hosting');
    }
  };

  const onCancel = () => {
    if (dirty) setDiscardOpen(true);
    else router.back();
  };

  return (
    <Screen entrance
      title="New room"
      header="compact"
      headerLeft={<GhostButton testID="room-create-cancel" title="Cancel" onPress={onCancel} />}
      keyboardAware
      footer={
        <PrimaryButton
          testID="room-create-submit"
          title={when === 'now' ? 'Start now' : 'Create room'}
          size="lg"
          fullWidth
          disabled={!valid}
          onPress={onSubmit}
        />
      }
    >
      {verificationStatus !== 'verified' ? (
        <Banner
          tone="warning"
          title="Verify your identity to host"
          message="A quick identity check helps everyone feel safer with hosts. Take your time."
          actionLabel="Verify when ready"
          onAction={() => router.push('/account/verify-identity')}
        />
      ) : null}

      <TextField
        testID="room-create-name-input"
        label="Room name"
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Evening calm circle"
        maxLength={60}
        showCount
      />
      <TextField
        testID="room-create-description-input"
        label="What's it about?"
        optional
        multiline
        value={description}
        onChangeText={setDescription}
        placeholder="A sentence to help people decide if it's for them"
        maxLength={200}
        showCount
      />

      <View style={{ gap: 8 }}>
        <SectionHeader title="Topic" first />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TOPICS.map((t) => (
            <Chip
              key={t}
              testID={`room-create-topic-${t.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
              label={t}
              variant="choice"
              role="radio"
              selected={topic === t}
              onPress={() => setTopic(t)}
            />
          ))}
        </View>
      </View>

      <SegmentedControl
        testID="room-create-when"
        accessibilityLabel="When"
        options={[
          { value: 'now', label: 'Now' },
          { value: 'later', label: 'Later' },
        ]}
        value={when}
        onChange={(v) => setWhen(v as 'now' | 'later')}
      />

      {when === 'later' ? (
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['Today', 'Tomorrow', 'This weekend'].map((d) => (
              <Chip key={d} label={d} selected={dayChip === d} onPress={() => setDayChip(d)} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['Morning · 8:00 AM', 'Afternoon · 1:00 PM', 'Evening · 8:00 PM'].map((t) => (
              <Chip key={t} label={t} selected={timeChip === t} onPress={() => setTimeChip(t)} />
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[`Doesn't repeat`, 'Weekly', 'Weekdays'].map((r) => (
              <Chip key={r} label={r} selected={repeat === r} onPress={() => setRepeat(r)} />
            ))}
          </View>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {LENGTHS.map((m) => (
          <Chip key={m} label={`${m} min`} selected={length === m} onPress={() => setLength(m)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SEATS.map((n) => (
          <Chip key={n} label={String(n)} selected={seats === n} onPress={() => setSeats(n)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {LANGS.map((l) => (
          <Chip
            key={l}
            label={l}
            variant="choice"
            role="checkbox"
            selected={langs.includes(l)}
            onPress={() =>
              setLangs((prev) => (prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l]))
            }
          />
        ))}
      </View>

      <SegmentedControl
        testID="room-create-mode"
        accessibilityLabel="Room mode"
        options={[{ value: 'video', label: 'Video room' }, { value: 'audio', label: 'Audio only' }]}
        value={mode}
        onChange={(v) => setMode(v as 'video' | 'audio')}
      />
      <ListRow
        title="Local room"
        subtitle="Welcome people nearby. We only use a coarse area, never an exact place."
        switchValue={local}
        onSwitchChange={setLocal}
        trailing="none"
      />
      <ListRow
        title="Welcome each person myself"
        subtitle="You will see each request before they join."
        switchValue={approval}
        onSwitchChange={setApproval}
        trailing="none"
      />

      <Checkbox
        testID="room-create-guidelines-checkbox"
        checked={guidelines}
        onChange={setGuidelines}
        label="I will host with kindness"
        description="Kindness first. AI safety checks listen for harm so we can step in; repeated harm can mean leaving the room. A small circle where everyone can be heard."
      />
      <Banner tone="info" title="Your circle, at a glance" message={`${seats} seats · ${length} min · ${mode === 'video' ? 'Video' : 'Audio only'}${local ? ' · Local' : ''} · ${langs.join(', ')}`} />
      <ConfirmSheet
        visible={discardOpen}
        title="Let this room go?"
        confirmLabel="Let it go"
        cancelLabel="Keep editing"
        tone="danger"
        onConfirm={() => {
          setDiscardOpen(false);
          router.back();
        }}
        onCancel={() => setDiscardOpen(false)}
      />
    </Screen>
  );
}