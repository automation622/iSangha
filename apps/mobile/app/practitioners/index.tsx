import { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Avatar, Chip, GlassCard, ListGroup, ListRow, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import {
  PRACTITIONER_DISCLAIMER,
  practitionerModalities,
  seedPractitioners,
} from '../../lib/practitioners';

export default function PractitionersList() {
  const router = useRouter();
  const [modality, setModality] = useState<string>('All');

  const filtered = useMemo(
    () =>
      modality === 'All'
        ? seedPractitioners
        : seedPractitioners.filter((p) => p.modality === modality),
    [modality],
  );

  return (
    <Screen
      title="Practitioners"
      subtitle="Independent peer wellness hosts"
      header="large"
      back
    >
      <Text variant="footnote" tone="tertiary">
        {PRACTITIONER_DISCLAIMER}
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="radiogroup"
        accessibilityLabel="Filter by modality"
        contentContainerStyle={{
          gap: 8,
          paddingRight: 20,
          marginHorizontal: -20,
          paddingLeft: 20,
        }}
      >
        {practitionerModalities.map((m) => (
          <Chip
            key={m}
            label={m}
            selected={modality === m}
            variant="filter"
            role="radio"
            onPress={() => setModality(m)}
          />
        ))}
      </ScrollView>

      <ListGroup title="Directory">
        {filtered.map((p) => (
          <ListRow
            key={p.id}
            title={p.name}
            subtitle={p.modality}
            leading={<Avatar name={p.name} size="md" decorative={false} />}
            onPress={() => router.push(`/practitioners/${p.id}`)}
          />
        ))}
      </ListGroup>

      {filtered.length === 0 ? (
        <GlassCard>
          <Text variant="callout" tone="secondary">
            No practitioners in this modality yet.
          </Text>
        </GlassCard>
      ) : null}

      <Text variant="footnote" tone="tertiary" align="center">
        {PRACTITIONER_DISCLAIMER}
      </Text>
    </Screen>
  );
}
