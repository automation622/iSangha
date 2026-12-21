import { useState } from 'react';
import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Chip, GlassCard, PrimaryButton, SecondaryButton, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { cinematic, NAVY_SCRIM } from '../../lib/cinematic';
import {
  APP_LANGUAGES,
  CONSENT_GATE_COPY,
  DONATION_CHOICES,
  NEARBY_HELPERS_DEMO,
  WARNING_STEPS,
  type ConsentGateState,
} from '../../lib/vision';

function useEntering(index = 0) {
  const { motion, reduceMotion } = useTheme();
  return reduceMotion
    ? undefined
    : FadeInUp.delay(Math.min(index, 5) * 40)
        .springify()
        .damping(motion.spring.snappy.damping)
        .stiffness(motion.spring.snappy.stiffness);
}

export function ConsentGateCard({
  state,
  peerName,
  onOpen,
  index = 0,
}: {
  state: ConsentGateState;
  peerName?: string;
  onOpen?: () => void;
  index?: number;
}) {
  const copy = CONSENT_GATE_COPY[state];
  const entering = useEntering(index);
  return (
    <Animated.View entering={entering}>
      <GlassCard>
        <View style={{ gap: 8 }}>
          <Text variant="overline" tone="tertiary">
            {state === 'open' ? '🔓 Consent gate open' : '🔒 Consent gate'}
          </Text>
          <Text variant="headline">{copy.title}</Text>
          <Text variant="body" tone="secondary">
            {copy.body}
            {peerName && state === 'waiting-peer' ? ` ${peerName} has not opened it yet.` : ''}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Chip label="1 · Meet in a room" variant="tag" selected={state !== 'locked-no-room'} />
            <Chip label="2 · Both open 1-on-1" variant="tag" selected={state === 'open'} />
            <Chip label="3 · Then chat" variant="tag" selected={state === 'open'} />
          </View>
          {state === 'waiting-you' && onOpen ? (
            <PrimaryButton title="Open 1-on-1 from my side" onPress={onOpen} />
          ) : null}
        </View>
      </GlassCard>
    </Animated.View>
  );
}

export function DonationPicker({
  title = 'Donation-based, always free to join',
  onChoose,
  index = 0,
}: {
  title?: string;
  onChoose?: (id: string) => void;
  index?: number;
}) {
  const [choice, setChoice] = useState('free');
  const entering = useEntering(index);
  const selected = DONATION_CHOICES.find((c) => c.id === choice);
  return (
    <Animated.View entering={entering}>
      <GlassCard>
        <View style={{ gap: 10 }}>
          <Text variant="overline" tone="tertiary">
            Not-for-profit · no fixed price
          </Text>
          <Text variant="headline">{title}</Text>
          <Text variant="body" tone="secondary">
            Nobody is locked out for money. Give only if this helps you — free is complete.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {DONATION_CHOICES.map((c) => (
              <Chip
                key={c.id}
                label={c.label}
                selected={choice === c.id}
                onPress={() => setChoice(c.id)}
              />
            ))}
          </View>
          {selected ? (
            <Text variant="footnote" tone="tertiary">
              {selected.note} Selecting an option does not charge you.
            </Text>
          ) : null}
          {onChoose ? (
            <PrimaryButton
              title={choice === 'free' ? 'Confirm joining free' : 'Confirm pledge (no payment taken yet)'}
              onPress={() => onChoose(choice)}
            />
          ) : (
            <Text variant="footnote" tone="tertiary">Preview only — donations are not being collected yet.</Text>
          )}
        </View>
      </GlassCard>
    </Animated.View>
  );
}

export function LanguagePicker({
  value,
  onChange,
  index = 0,
}: {
  value: string;
  onChange: (code: string) => void;
  index?: number;
}) {
  const entering = useEntering(index);
  return (
    <Animated.View entering={entering}>
      <GlassCard>
        <View style={{ gap: 10 }}>
          <Text variant="overline" tone="tertiary">
            All languages, over time
          </Text>
          <Text variant="headline">Your language</Text>
          <Text variant="body" tone="secondary">
            Rooms match your language when possible. More languages keep arriving.
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {APP_LANGUAGES.map((l) => (
              <Chip
                key={l.code}
                label={`${l.nativeLabel} · ${l.label}`}
                selected={value === l.code}
                onPress={() => onChange(l.code)}
              />
            ))}
          </View>
        </View>
      </GlassCard>
    </Animated.View>
  );
}

export function LocalSosCard({
  onSos,
  index = 0,
}: {
  onSos?: () => void;
  index?: number;
}) {
  const entering = useEntering(index);
  return (
    <Animated.View entering={entering}>
      <GlassCard padding={0} radius="xl">
        <View style={{ borderRadius: 24, overflow: 'hidden' }}>
          <Image source={cinematic.circleDusk} resizeMode="cover" style={{ width: '100%', height: 150 }} />
          <LinearGradient colors={[...NAVY_SCRIM]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110 }} />
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 }}>
            <Text variant="overline" style={{ color: '#F6D47A' }}>
              Local community SOS
            </Text>
            <Text variant="title2" style={{ color: '#FFFFFF' }}>
              Help nearby, in minutes
            </Text>
          </View>
        </View>
        <View style={{ padding: 16, gap: 10 }}>
          <Text variant="body" tone="secondary">
            Hit SOS and nearby community members can call or step in. Coarse distance only — your exact
            location stays private until you share it.
          </Text>
          {NEARBY_HELPERS_DEMO.map((h) => (
            <View key={h.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <Text variant="bodyStrong">{h.name}</Text>
              <Text variant="footnote" tone="secondary">
                ~{h.minutesAway} min away · {h.can}
              </Text>
            </View>
          ))}
          {onSos ? <PrimaryButton title="SOS — ask nearby community" icon="heart" onPress={onSos} /> : null}
          <Text variant="footnote" tone="tertiary">
            In immediate danger, call your local emergency number first.
          </Text>
        </View>
      </GlassCard>
    </Animated.View>
  );
}

export function WarningStepsCard({ activeLevel = 0, index = 0 }: { activeLevel?: number; index?: number }) {
  const entering = useEntering(index);
  return (
    <Animated.View entering={entering}>
      <GlassCard>
        <View style={{ gap: 10 }}>
          <Text variant="overline" tone="tertiary">
            Zero bullying · AI-monitored voice
          </Text>
          <Text variant="headline">Warning cards keep rooms safe</Text>
          <Text variant="body" tone="secondary">
            Voice calls are monitored live for community guidelines. Cross the line and warnings follow —
            after 2–3, you are removed.
          </Text>
          {WARNING_STEPS.map((s) => (
            <View
              key={s.level}
              style={{
                flexDirection: 'row',
                gap: 12,
                alignItems: 'flex-start',
                opacity: activeLevel === 0 || activeLevel >= s.level ? 1 : 0.55,
              }}
            >
              <Chip label={String(s.level)} variant="tag" selected={activeLevel >= s.level} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="bodyStrong">{s.title}</Text>
                <Text variant="footnote" tone="secondary">
                  {s.body}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </GlassCard>
    </Animated.View>
  );
}

export function FreeForeverCard({ onDonate, index = 0 }: { onDonate?: () => void; index?: number }) {
  const entering = useEntering(index);
  return (
    <Animated.View entering={entering}>
      <GlassCard>
        <View style={{ gap: 8 }}>
          <Text variant="overline" tone="tertiary">
            Pure not-for-profit
          </Text>
          <Text variant="headline">Free for everyone. Always.</Text>
          <Text variant="body" tone="secondary">
            No paywall, no clout, no following, no swiping. If upkeep ever needs support, it is at most
            $1/month — and free if you cannot afford even that.
          </Text>
          {onDonate ? <SecondaryButton title="Support upkeep (optional)" onPress={onDonate} /> : null}
        </View>
      </GlassCard>
    </Animated.View>
  );
}
