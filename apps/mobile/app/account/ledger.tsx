import { useMemo } from 'react';
import { View } from 'react-native';
import { Chip, GlassCard, ListGroup, SectionHeader, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { CountUp } from '../../components/motion/CountUp';
import { EmptyState } from '../../components/ui/EmptyState';
import { useApp } from '../../lib/AppContext';
import { LedgerRow } from '../../components/progress/LedgerRow';
import { formatDateHeading } from '../../lib/format';
import { useRouter } from 'expo-router';

const EARN_CHIPS = [
  { label: '+25 Reflection', reason: 'feedback_complete' as const },
  { label: '+15 Room', reason: 'room_attended' as const },
  { label: '+10 Practice day', reason: 'practice_day' as const },
  { label: '+12 Lesson', reason: 'lesson_complete' as const },
  { label: '+8 Peer appreciation', reason: 'high_peer_rating' as const },
];

export default function KarmaLedgerScreen() {
  const router = useRouter();
  const { karmaLedger, karmaBalance } = useApp();

  const groups = useMemo(() => {
    const sorted = [...karmaLedger].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    const map = new Map<string, typeof sorted>();
    for (const entry of sorted) {
      if (entry.delta < 0) continue;
      const key = formatDateHeading(new Date(entry.createdAt).toISOString());
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }
    return [...map.entries()];
  }, [karmaLedger]);

  return (
    <Screen entrance title="Karma" header="compact">
      <GlassCard tint="karma" style={{ alignItems: 'center', gap: 8 }}>
        <CountUp value={karmaBalance} variant="numeralXL" tone="karma" accessibilityLabel={`${karmaBalance} karma gathered`} />
        <Text variant="footnote" tone="secondary">
          karma gathered
        </Text>
        <Text variant="caption" tone="tertiary" align="center">
          A quiet record of showing up — for yourself, and for others. It is never spent,
          ranked or compared, and resting never takes it away.
        </Text>
      </GlassCard>
      <SectionHeader title="How karma gathers" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {EARN_CHIPS.map((c) => (
          <Chip key={c.reason} variant="tag" label={c.label} disabled accessibilityLabel={c.label} />
        ))}
      </View>
      {groups.length === 0 ? (
        <EmptyState
          illustration="ledger"
          title="Nothing here yet — that's okay"
          body="When you sit in a circle, practise, or reflect, a note of it will rest here. No hurry, and nothing to catch up on."
          actionLabel="Find my circle"
          onAction={() => router.push('/rooms')}
        />
      ) : (
        groups.map(([heading, entries]) => (
          <View key={heading} style={{ gap: 8 }}>
            <Text variant="overline" tone="tertiary">
              {heading}
            </Text>
            <ListGroup>
              {entries.map((e) => (
                <LedgerRow
                  key={e.id}
                  reason={e.reason}
                  delta={e.delta}
                  createdAt={new Date(e.createdAt)}
                />
              ))}
            </ListGroup>
          </View>
        ))
      )}
    </Screen>
  );
}