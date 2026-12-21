import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AnimatedFilterChips,
  Avatar,
  BottomSheet,
  Chip,
  GhostButton,
  IconButton,
  ListGroup,
  ListRow,
  PrimaryButton,
  Text,
} from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  PRACTITIONER_DISCLAIMER,
  practitionerModalities,
  seedPractitioners,
} from '../../lib/practitioners';

export default function PractitionersList() {
  const router = useRouter();
  const [modality, setModality] = useState<string>('All');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sheetModalities, setSheetModalities] = useState<Set<string>>(() => new Set());

  const filtered = useMemo(() => {
    if (sheetModalities.size > 0) {
      return seedPractitioners.filter((p) => sheetModalities.has(p.modality));
    }
    return modality === 'All'
      ? seedPractitioners
      : seedPractitioners.filter((p) => p.modality === modality);
  }, [modality, sheetModalities]);

  const sheetOptions = practitionerModalities.filter((m) => m !== 'All');

  const toggleSheetModality = (value: string) => {
    setSheetModalities((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
    setModality('All');
  };

  const applySheetFilters = () => {
    setFilterOpen(false);
    if (sheetModalities.size === 1) {
      setModality([...sheetModalities][0]!);
    }
  };

  return (
    <>
      <Screen
        title="Practitioners"
        subtitle="Independent peer wellness hosts"
        header="large"
        back
        headerRight={
          <IconButton
            icon="options-outline"
            variant="ghost"
            accessibilityLabel="Filter practitioners"
            onPress={() => setFilterOpen(true)}
          />
        }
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
              selected={modality === m && sheetModalities.size === 0}
              variant="filter"
              role="radio"
              onPress={() => {
                setSheetModalities(new Set());
                setModality(m);
              }}
            />
          ))}
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState
            illustration="search"
            title="No practitioners in this modality"
            body="Try another filter, or check back as hosts join the directory."
            actionLabel="Show all"
            onAction={() => {
              setModality('All');
              setSheetModalities(new Set());
            }}
            compact
          />
        ) : (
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
        )}

        <Text variant="footnote" tone="tertiary" align="center">
          {PRACTITIONER_DISCLAIMER}
        </Text>
      </Screen>

      <BottomSheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter hosts"
        subtitle="Select one or more modalities"
        draggable
        snapPoints={[0.68, 0.42]}
        resultCount={filtered.length}
      >
        <AnimatedFilterChips
          options={sheetOptions}
          selected={sheetModalities}
          onToggle={toggleSheetModality}
          accessibilityLabel="Modality filters"
        />
        <View style={{ marginTop: 20, gap: 10 }}>
          <GhostButton
            title="Clear filters"
            onPress={() => {
              setSheetModalities(new Set());
              setModality('All');
            }}
          />
          <PrimaryButton title="Show results" fullWidth onPress={applySheetFilters} />
        </View>
      </BottomSheet>
    </>
  );
}