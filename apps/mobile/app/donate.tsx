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

type Choice = 'free' | 'upkeep' | 'custom';

export default function DonateScreen() {
  const toast = useToast();
  const router = useRouter();
  const { colors } = useTheme();
  const [choice, setChoice] = useState<Choice>('free');
  const [custom, setCustom] = useState('');
  const [cadence, setCadence] = useState<'once' | 'monthly'>('once');
  const [coverFee, setCoverFee] = useState(false);
  const [busy, setBusy] = useState(false);
  const customCents = Math.round((parseFloat(custom) || 0) * 100);
  const amountCents = choice === 'free' ? 0 : choice === 'upkeep' ? 100 : customCents;
  const invalid = choice === 'custom' && customCents <= 0;

  const confirm = async () => {
    if (busy || invalid) return;
    setBusy(true);
    try {
      await marketplaceApi.donate({ amountCents });
      const record: DonationRecord = {
        id: `${Date.now()}`, amountCents, cadence: choice === 'free' ? 'once' : cadence,
        status: 'pledged', createdAt: new Date().toISOString(),
        context: choice === 'free' ? 'Joined free' : 'Upkeep gratitude pledge',
      };
      const existing = await loadLocalList<DonationRecord>('donations', []);
      await saveLocal('donations', [record, ...existing]);
      feedback(choice === 'free' ? 'bloom' : 'donate');
      toast.show({
        title: choice === 'free' ? 'Welcome — joining free, complete' : 'Thank you — pledge recorded, no payment taken yet',
        tone: 'success',
      });
      router.push('/trust');
    } finally { setBusy(false); }
  };

  return (
    <Screen entrance title="Support iSangha" header="large" back>
      <FreeForeverCard index={0} />
      <GlassCard><View style={{ gap: 12 }}>
        <Text variant="overline" tone="tertiary">Gratitude, never a gate</Text>
        <Text variant="headline">Give only if this helps you</Text>
        <Text variant="body" tone="secondary">
          Your support keeps rooms, safety and languages free for everyone. Selecting never charges you;
          payments are not live yet, so this records a pledge only.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <Chip label="Join free · $0" selected={choice === 'free'} onPress={() => setChoice('free')} />
          <Chip label="$1 upkeep" selected={choice === 'upkeep'} onPress={() => setChoice('upkeep')} />
          <Chip label="Custom amount" selected={choice === 'custom'} onPress={() => setChoice('custom')} />
        </View>
        {choice === 'custom' ? (
          <TextInput
            value={custom} onChangeText={setCustom} keyboardType="decimal-pad"
            placeholder="Amount in USD, e.g. 5" placeholderTextColor={colors.textTertiary}
            accessibilityLabel="Custom donation amount in US dollars"
            style={{ minHeight: 48, borderWidth: 1, borderColor: colors.separator, borderRadius: 14, paddingHorizontal: 14, color: colors.textPrimary, fontSize: 17 }}
          />
        ) : null}
        {choice !== 'free' ? (
          <>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Chip label="One-time" selected={cadence === 'once'} onPress={() => setCadence('once')} />
              <Chip label="Monthly" selected={cadence === 'monthly'} onPress={() => setCadence('monthly')} />
            </View>
            <Chip label={coverFee ? '✓ Cover payment fee' : 'Cover payment fee (optional)'} selected={coverFee} onPress={() => setCoverFee(!coverFee)} />
            <Text variant="footnote" tone="tertiary">
              UPI, cards and wallets by region when payments open. Fees shown before you confirm. {TRUST_COPY.cancel}
            </Text>
          </>
        ) : (
          <Text variant="footnote" tone="tertiary">Equal dignity, one tap, no explanation required. Free is complete.</Text>
        )}
        <PrimaryButton
          title={choice === 'free' ? 'Confirm joining free' : invalid ? 'Enter an amount' : 'Confirm pledge (no payment yet)'}
          disabled={invalid || busy} onPress={() => void confirm()}
        />
        <SecondaryButton title="See Trust Centre — where support goes" onPress={() => router.push('/trust')} />
      </View></GlassCard>
      <GlassCard><View style={{ gap: 8 }}>
        <Text variant="headline">Practitioners & events</Text>
        <Text variant="body" tone="secondary">
          Join free, attend, then give gratitude after value if you wish. Hosts never see who gave what —
          only aggregate totals. Nobody is locked out.
        </Text>
      </View></GlassCard>
    </Screen>
  );
}
