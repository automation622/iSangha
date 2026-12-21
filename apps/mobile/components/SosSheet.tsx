import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { router } from 'expo-router';
import {
  advanceSosListenerFlow,
  initialSosFlow,
  SOS_DISCLAIMER,
  type SosFlowState,
} from '@isangha/shared';
import {
  BottomSheet,
  GhostButton,
  GlowOrb,
  ListGroup,
  ListRow,
  PrimaryButton,
  SectionHeader,
  SecondaryButton,
  Text,
  useBreathCycle,
  GlassSurface,
  IconButton,
} from '@isangha/ui';
import { HELPLINES } from '../lib/content';
import { useApp } from '../lib/AppContext';
import { useToast } from './shell/Toast';
import { NEARBY_HELPERS_DEMO } from '../lib/vision';

type Props = {
  visible: boolean;
  onClose: () => void;
  sessionId?: string;
  variant?: 'glass' | 'immersive';
};

function regionOrder() {
  try {
    const loc = Intl.DateTimeFormat().resolvedOptions().locale;
    const region = loc.split('-')[1]?.toUpperCase();
    if (region === 'IN') return ['IN', 'US', 'GB', 'CA'];
    if (region === 'US') return ['US', 'GB', 'CA', 'IN'];
    if (region === 'GB' || region === 'UK') return ['GB', 'US', 'CA', 'IN'];
    if (region === 'CA') return ['CA', 'US', 'GB', 'IN'];
  } catch {
    /* ignore */
  }
  return ['US', 'GB', 'CA', 'IN'];
}

function formatCountdown(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function HelplineList() {
  const ordered = [...HELPLINES].sort((a, b) => {
    const order = regionOrder();
    const key = (c: string) => (c === 'UK' ? 'GB' : c);
    return order.indexOf(key(a.code)) - order.indexOf(key(b.code));
  });

  return (
    <ListGroup>
      {ordered.map((h) => (
        <ListRow
          key={h.label}
          title={h.label}
          subtitle={`${h.country} · ${h.number}`}
          trailing={
            <IconButton
              icon="call"
              accessibilityLabel={`Call ${h.label}`}
              variant="solid"
              size={40}
              onPress={() => void Linking.openURL(`tel:${h.number.replace(/\s/g, '')}`)}
            />
          }
        />
      ))}
    </ListGroup>
  );
}

export function SosSheet({ visible, onClose, sessionId, variant = 'glass' }: Props) {
  const { recordSos, demoSosForceAnswer, setDemoSosForceAnswer } = useApp();
  const { show: showToast } = useToast();
  const [flow, setFlow] = useState<SosFlowState>(() => initialSosFlow());
  const [breathOpen, setBreathOpen] = useState(false);
  const [running, setRunning] = useState(false);
  const [hostNotified, setHostNotified] = useState(false);
  const { progress, phase, secondsLeft } = useBreathCycle({ inhale: 4, hold: 2, exhale: 6 }, running);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!visible) return;
    recordSos('open', sessionId);
    setFlow(initialSosFlow());
    setBreathOpen(false);
    setRunning(false);
    setHostNotified(false);
    setSeconds(0);
  }, [recordSos, sessionId, visible]);

  useEffect(() => {
    if (!visible || flow.phase !== 'countdown') return;
    const id = setInterval(() => {
      setFlow((prev) => advanceSosListenerFlow(prev, { tickSeconds: 1 }));
    }, 1000);
    return () => clearInterval(id);
  }, [visible, flow.phase]);

  /** Phase 1.10 — DemoMenu sets demoSosForceAnswer; advance when in countdown. */
  useEffect(() => {
    if (!demoSosForceAnswer || !visible || flow.phase !== 'countdown') return;
    setFlow((prev) => advanceSosListenerFlow(prev, { forceAnswer: true }));
    setDemoSosForceAnswer(false);
  }, [demoSosForceAnswer, visible, flow.phase, setDemoSosForceAnswer]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (running && seconds >= 60) {
      setRunning(false);
    }
  }, [running, seconds]);

  const startListener = () => {
    setFlow((prev) => advanceSosListenerFlow(prev, {}));
  };

  const showResources = flow.phase === 'resources' || flow.phase === 'fallback';
  const listenerName = flow.listenerName ?? 'Maya';

  return (
    <BottomSheet visible={visible} onClose={onClose} variant={variant} title="You're not alone">
      {showResources ? (
        <>
          <Text variant="body" tone="secondary" style={{ marginBottom: 12 }}>
            If you are in immediate danger, call your local emergency number now.
          </Text>
          <SectionHeader title="Nearby community (preview examples)" />
          <Text variant="footnote" tone="secondary" style={{ marginBottom: 8 }}>These are example helpers only — live nearby matching is not connected yet. For real help right now, please use the crisis lines below or your local emergency number.</Text>
          <ListGroup>
            {NEARBY_HELPERS_DEMO.map((h) => (
              <ListRow key={h.id} title={`${h.name} · ~${h.minutesAway} min away`} subtitle={h.can} leading="people-outline" trailing="none" />
            ))}
          </ListGroup>
          <SectionHeader title="Crisis lines" />
          <HelplineList />
          {flow.phase === 'resources' ? (
            <View style={{ gap: 10, marginTop: 16 }}>
              <PrimaryButton
                fullWidth
                icon="heart-outline"
                title="Find nearest opted-in helper"
                onPress={() => { onClose(); router.push('/sos'); }}
              />
              <SecondaryButton
                fullWidth
                icon="people-outline"
                title="Preview: talk to a listener"
                onPress={startListener}
              />
              <SecondaryButton fullWidth title="I'm safe" onPress={onClose} />
            </View>
          ) : (
            <View style={{ gap: 10, marginTop: 16 }}>
              <Text variant="callout" tone="secondary">
                We're sorry — a listener isn't available just now. You still deserve support: please use the crisis lines above.
              </Text>
              <SecondaryButton fullWidth title="I'm safe" onPress={onClose} />
            </View>
          )}
          {sessionId && flow.phase === 'resources' ? (
            <SecondaryButton
              fullWidth
              icon="notifications-outline"
              title={hostNotified ? 'Alert recorded on this device' : 'Record a host alert'}
              disabled={hostNotified}
              onPress={() => {
                recordSos('alert_host', sessionId);
                setHostNotified(true);
                showToast({ title: 'Recorded here only — host notification is not live yet' });
              }}
              style={{ marginTop: 12 }}
            />
          ) : null}
        </>
      ) : null}

      {flow.phase === 'countdown' ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 12 }}>
          <Text variant="headline">Connecting you to a listener</Text>
          <Text variant="title1">{formatCountdown(flow.countdownSecondsLeft)}</Text>
          <Text variant="body" tone="secondary" align="center">
            Please stay with us if you can. This is peer support, not emergency care — if you are in immediate danger, call your local emergency number now.
          </Text>
          <Text variant="footnote" tone="tertiary" align="center">Honestly: listener matching is a preview and is not connected to a live listener yet. The crisis lines are real — please use them.</Text>
          <GhostButton title="Cancel" onPress={onClose} />
        </View>
      ) : null}

      {flow.phase === 'listener_joining' ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 12 }}>
          <Text variant="headline">{listenerName} (listener) is joining… (preview)</Text>
          <Text variant="body" tone="secondary" align="center">
            This preview is not connected to a live listener yet. Please use a crisis line for real support, and breathe with us in the meantime if it helps.
          </Text>
          <SecondaryButton fullWidth title="Close" onPress={onClose} />
        </View>
      ) : null}

      {showResources ? (
        <>
          <GhostButton
            title={breathOpen ? 'Hide breathing' : 'Optional: breathe with me'}
            onPress={() => setBreathOpen((v) => !v)}
            style={{ marginTop: 16, alignSelf: 'center' }}
          />
          {breathOpen ? (
            <GlassSurface level="strong" radius="xl" padding={5} style={{ marginTop: 12 }}>
              <Text variant="headline" style={{ marginBottom: 12 }}>
                Breathe with me
              </Text>
              <View style={{ alignItems: 'center', gap: 8 }}>
                <GlowOrb size={120} mode={running ? 'breathe' : 'static'} progress={progress}>
                  {running ? (
                    <Text variant="label" tone="secondary">
                      {phase}
                    </Text>
                  ) : null}
                </GlowOrb>
                {running ? (
                  <Text variant="footnote" tone="secondary">
                    {secondsLeft}s
                  </Text>
                ) : null}
                {running && seconds >= 60 ? (
                  <Text variant="footnote" tone="secondary">
                    You did that. Take all the time you need — there's nowhere else you have to be.
                  </Text>
                ) : null}
                {!running ? (
                  <SecondaryButton
                    title="Start 1-minute breathing"
                    icon="play"
                    onPress={() => {
                      setSeconds(0);
                      setRunning(true);
                    }}
                  />
                ) : (
                  <GhostButton title="Stop breathing exercise" onPress={() => setRunning(false)} />
                )}
              </View>
            </GlassSurface>
          ) : null}
        </>
      ) : null}

      <Text variant="footnote" tone="tertiary" align="center" style={{ marginTop: 16 }}>
        {SOS_DISCLAIMER}
      </Text>
      {showResources ? (
        <GhostButton title="Close" onPress={onClose} style={{ marginTop: 8, alignSelf: 'center' }} />
      ) : null}
    </BottomSheet>
  );
}
