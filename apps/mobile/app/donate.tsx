import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Chip, GlassCard, PrimaryButton, SecondaryButton, Text } from '@isangha/ui';
import { Screen } from '../components/Screen';
import { FreeForeverCard } from '../components/vision/VisionCards';
import { useToast } from '../components/shell/Toast';
import { marketplaceApi } from '../lib/marketplaceApi';
import { loadLocalList, saveLocal } from '../lib/localStore';
import { TRUST_COPY, type DonationRecord } from '../lib/trust';
import { useTheme } from '../lib/theme';
import { feedback } from '../lib/feedback';
import {
  DONATION_CHOICES,
  formatDonationUsd,
  parseCustomDonationCents,
  type DonationChoiceId,
} from '../lib/vision';

export default function DonateScreen() {
  const toast = useToast();
  const router = useRouter();
  const { colors } = useTheme();
  const [choice, setChoice] = useState<DonationChoiceId>('free');
  const [custom, setCustom] = useState('');
  const [cadence, setCadence] = useState<'once' | 'monthly'>('once');
  const [busy, setBusy] = useState(false);

  const selected = DONATION_CHOICES.find((item) => item.id === choice);
  const customCents = parseCustomDonationCents(custom);
  const amountCents =
    choice === 'custom' ? customCents : Math.round((selected?.amountUsd ?? 0) * 100);
  const invalid = choice === 'custom' && customCents <= 0;
  const amountLabel = formatDonationUsd(amountCents);
  const cadenceLabel = cadence === 'monthly' ? 'monthly' : 'one-time';

  const confirm = async () => {
    if (busy || invalid) return;
    setBusy(true);
    try {
      await marketplaceApi.donate({ amountCents });
      const record: DonationRecord = {
        id: `${Date.now()}`,
        amountCents,
        cadence: choice === 'free' ? 'once' : cadence,
        status: 'pledged',
        createdAt: new Date().toISOString(),
        context: choice === 'free' ? 'Joined free' : 'Optional gratitude pledge',
      };
      const existing = await loadLocalList<DonationRecord>('donations', []);
      await saveLocal('donations', [record, ...existing]);
      feedback(choice === 'free' ? 'bloom' : 'donate');
      toast.show({
        title:
          choice === 'free'
            ? 'Welcome — joining free, complete'
            : `Thank you — ${amountLabel} ${cadenceLabel} pledge recorded, no payment taken yet`,
        tone: 'success',
      });
      router.push('/trust');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen entrance title="Support iSangha" header="large" back>
      <FreeForeverCard index={0} />
      <GlassCard>
        <View style={{ gap: 12 }}>
          <Text variant="overline" tone="tertiary">
            Gratitude, never a gate
          </Text>
          <Text variant="headline">Give only if this helps you</Text>
          <Text variant="body" tone="secondary">
            Free is complete, with equal dignity. Optional support keeps rooms, safety and languages
            free for everyone; a larger gift never buys access, features or status. Selecting an
            amount never charges you. Payments are not live yet, so confirming records a pledge only.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {DONATION_CHOICES.map((item) => (
              <Chip
                key={item.id}
                label={item.label}
                variant="choice"
                role="radio"
                selected={choice === item.id}
                onPress={() => setChoice(item.id)}
                accessibilityLabel={
                  item.id === 'free'
                    ? 'Join free for zero dollars, complete access'
                    : item.id === 'custom'
                      ? 'Custom optional donation amount'
                      : `Optional ${item.label} donation pledge`
                }
              />
            ))}
          </View>
          {selected ? (
            <Text variant="footnote" tone="tertiary">
              {selected.note}
            </Text>
          ) : null}
          {choice === 'custom' ? (
            <TextInput
              value={custom}
              onChangeText={setCustom}
              keyboardType="decimal-pad"
              placeholder="Custom amount in USD, e.g. 25"
              placeholderTextColor={colors.textTertiary}
              accessibilityLabel="Custom donation amount in US dollars"
              style={{
                minHeight: 48,
                borderWidth: 1,
                borderColor: colors.separator,
                borderRadius: 14,
                paddingHorizontal: 14,
                color: colors.textPrimary,
                fontSize: 17,
              }}
            />
          ) : null}
          {choice !== 'free' ? (
            <>
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Chip
                  label="One-time"
                  variant="choice"
                  role="radio"
                  selected={cadence === 'once'}
                  onPress={() => setCadence('once')}
                />
                <Chip
                  label="Monthly"
                  variant="choice"
                  role="radio"
                  selected={cadence === 'monthly'}
                  onPress={() => setCadence('monthly')}
                />
              </View>
              <Text variant="footnote" tone="tertiary">
                This confirms a {amountLabel} {cadenceLabel} pledge only — no payment is taken
                today. When payments open, the payment method, any fee and the final total will be
                shown for a separate confirmation. {TRUST_COPY.cancel}
              </Text>
            </>
          ) : (
            <Text variant="footnote" tone="tertiary">
              Equal dignity, one tap, no explanation required. Free is complete.
            </Text>
          )}
          <PrimaryButton
            title={
              choice === 'free'
                ? 'Confirm joining free'
                : invalid
                  ? 'Enter a custom amount'
                  : `Confirm ${amountLabel} ${cadenceLabel} pledge (no payment yet)`
            }
            disabled={invalid || busy}
            onPress={() => void confirm()}
          />
          <SecondaryButton
            title="See Trust Centre — where support goes"
            onPress={() => router.push('/trust')}
          />
        </View>
      </GlassCard>
      <GlassCard>
        <View style={{ gap: 8 }}>
          <Text variant="headline">Practitioners & events</Text>
          <Text variant="body" tone="secondary">
            Join free, attend, then give gratitude after value if you wish. Hosts never see who gave
            what — only aggregate totals. Nobody is locked out.
          </Text>
        </View>
      </GlassCard>
    </Screen>
  );
}
