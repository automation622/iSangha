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
        context: choice === 'free' ? 'Joined free — complete' : 'Gratitude pledge — no payment taken yet',
      };
      const existing = await loadLocalList<DonationRecord>('donations', []);
      await saveLocal('donations', [record, ...existing]);
      feedback(choice === 'free' ? 'bloom' : 'donate');
      toast.show({
        title:
          choice === 'free'
            ? 'Welcome in — free is complete, and we are glad you are here'
            : `Thank you, truly — your ${amountLabel} ${cadenceLabel} pledge is recorded. No payment has been taken`,
        tone: 'success',
      });
      router.push('/trust');
    } catch {
      toast.show({
        title: "That didn't go through — nothing was recorded or charged. Try once more, whenever you're ready",
        tone: 'warning',
      });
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
          <Text variant="headline">Give only if it feels right</Text>
          <Text variant="body" tone="secondary">
            We're glad you're here, and free is complete — with equal dignity, always. If iSangha
            has held you and you'd like to help hold it for others, optional support keeps rooms,
            safety and languages free for everyone. A larger gift never buys access, features or
            status, and choosing an amount never charges you: payments are not live yet, so
            confirming simply records a pledge.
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
              placeholder="An amount that feels right (USD), e.g. 25"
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
                This records a {amountLabel} {cadenceLabel} pledge only — no payment is taken
                today, and nothing is owed. When payments open, we'll show the payment method, any
                fee and the final total, and ask you to confirm again before anything is charged.{' '}
                {TRUST_COPY.cancel}
              </Text>
            </>
          ) : (
            <Text variant="footnote" tone="tertiary">
              Equal dignity, one tap, no explanation needed. Free is complete — truly.
            </Text>
          )}
          <PrimaryButton
            title={
              choice === 'free'
                ? 'Join free — welcome in'
                : invalid
                  ? 'Choose an amount that feels right'
                  : `Confirm ${amountLabel} ${cadenceLabel} pledge (no payment yet)`
            }
            disabled={invalid || busy}
            onPress={() => void confirm()}
          />
          <SecondaryButton
            title="See the Trust Centre — where support goes"
            onPress={() => router.push('/trust')}
          />
        </View>
      </GlassCard>
      <GlassCard>
        <View style={{ gap: 8 }}>
          <Text variant="headline">Practitioners & circles</Text>
          <Text variant="body" tone="secondary">
            Join free and sit with a circle first. Afterwards, if it helped, you may offer
            gratitude — only if you wish. Hosts never see who gave what, only totals. Nobody is
            ever turned away for giving nothing.
          </Text>
        </View>
      </GlassCard>
    </Screen>
  );
}
