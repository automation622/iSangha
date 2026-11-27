import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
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

export function SosSheet({ visible, onClose, sessionId, variant = 'glass' }: Props) {
  const { recordSos } = useApp();
  const { show: showToast } = useToast();
  const [running, setRunning] = useState(false);
  const [hostNotified, setHostNotified] = useState(false);
  const { progress, phase, secondsLeft } = useBreathCycle({ inhale: 4, hold: 2, exhale: 6 }, running);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (visible) recordSos('open', sessionId);
  }, [recordSos, sessionId, visible]);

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

  const ordered = [...HELPLINES].sort((a, b) => {
    const order = regionOrder();
    const key = (c: string) => (c === 'UK' ? 'GB' : c);
    return order.indexOf(key(a.code)) - order.indexOf(key(b.code));
  });

  return (
    <BottomSheet visible={visible} onClose={onClose} variant={variant} title="You're not alone">
      <Text variant="body" tone="secondary" style={{ marginBottom: 16 }}>
        If you are in immediate danger, call your local emergency number now.
      </Text>
      <GlassSurface level="strong" radius="xl" padding={5} style={{ marginBottom: 20 }}>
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
              Well done. Take your time.
            </Text>
          ) : null}
          {!running ? (
            <SecondaryButton title="Start 1-minute breathing" icon="play" onPress={() => { setSeconds(0); setRunning(true); }} />
          ) : (
            <GhostButton title="Stop" onPress={() => setRunning(false)} />
          )}
        </View>
      </GlassSurface>
      <SectionHeader title="Talk to someone now" />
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
      {sessionId ? (
        <SecondaryButton
          fullWidth
          icon="notifications-outline"
          title={hostNotified ? 'Host notified' : 'Quietly alert the host'}
          disabled={hostNotified}
          onPress={() => {
            recordSos('alert_host', sessionId);
            setHostNotified(true);
            showToast({ title: 'The host has been notified', tone: 'success' });
          }}
          style={{ marginTop: 16 }}
        />
      ) : null}
      <Text variant="footnote" tone="tertiary" align="center" style={{ marginTop: 16 }}>
        iSangha offers peer support. It is not a replacement for emergency care.
      </Text>
      <GhostButton title="Close" onPress={onClose} style={{ marginTop: 8, alignSelf: 'center' }} />
    </BottomSheet>
  );
}