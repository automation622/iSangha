import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import {
  Checkbox, Chip, GlassCard, ListGroup, ListRow, PrimaryButton, SecondaryButton,
  SectionHeader, Text, TextField,
} from '@isangha/ui';
import { feedback } from '../lib/feedback';
import { marketplaceApi } from '../lib/marketplaceApi';
import {
  DEFAULT_SOS_PREFS, loadSosPrefs, rankSosHelpers, saveSosPrefs, SOS_PREVIEW_CANDIDATES,
  SOS_WAVES, type SosConsentPrefs, type SosNeed, type SosWave,
} from '../lib/sosMatching';
import { useToast } from './shell/Toast';
import { entrance, exit, layoutTransition, springFloat, springSnappy, } from '../lib/motion';
import { useTheme } from '../lib/theme';
import { useAnimationActive } from '../lib/useAnimationActive';

const NEEDS: { id: SosNeed; label: string }[] = [
  { id: 'talk_now', label: 'Talk now' },
  { id: 'stay_on_phone', label: 'Stay on phone' },
  { id: 'step_in_nearby', label: 'Someone nearby' },
];
const LANGUAGES = ['English', 'Hindi', 'Assamese'];

type AlertState = { id: string; wave: SosWave; live: boolean } | null;

function SosRing({
  size,
  reached,
  pulse,
}: {
  size: number;
  reached: boolean;
  pulse: ReturnType<typeof useSharedValue<number>>;
}) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => ({
    opacity: reached ? 0.28 + (pulse.value - 1) * 1.4 : 0.1,
    transform: [{ scale: reached ? pulse.value : 0.92 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: colors.warning as string,
          backgroundColor: colors.warningSoft as string,
        },
        style,
      ]}
    />
  );
}

/**
 * Calm amber wave rings: the active SOS wave expands 5 -> 15 -> 30 min.
 * A slow spring heartbeat, never alarm-red flashing. Reduce Motion shows
 * the reached rings statically.
 */
function SosWaveRings({ wave, active }: { wave: SosWave; active: boolean }) {
  const { colors, reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (!active || reduceMotion || !animActive) {
      cancelAnimation(pulse);
      pulse.value = withSpring(1, springSnappy);
      return;
    }
    pulse.value = withRepeat(
      withSequence(
        withSpring(1.12, springFloat),
        withSpring(1, springFloat),
      ),
      -1,
      true,
    );
    return () => cancelAnimation(pulse);
  }, [active, animActive, pulse, reduceMotion]);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  return (
    <View
      accessible
      accessibilityLabel={active ? `SOS wave ${wave} of 3, asking nearest helpers first` : 'SOS nearest helper matching'}
      style={{ alignItems: 'center', justifyContent: 'center', height: 92 }}
    >
      {[84, 62, 42].map((size, i) => (
        <SosRing key={size} size={size} reached={i + 1 <= wave} pulse={pulse} />
      ))}
      <Animated.View style={heartStyle}>
        <Ionicons name="heart" size={24} color={colors.warning as string} />
      </Animated.View>
      <Text variant="caption" tone="secondary" style={{ marginTop: 54 }}>
        {active ? SOS_WAVES[wave].label : 'Nearest first, widening gently'}
      </Text>
    </View>
  );
}

export function SosMatchingCard({ onOpenCrisisLines }: { onOpenCrisisLines?: () => void }) {
  const toast = useToast();
  const { reduceMotion } = useTheme();
  const [prefs, setPrefs] = useState<SosConsentPrefs>(DEFAULT_SOS_PREFS);
  const [need, setNeed] = useState<SosNeed>('talk_now');
  const [language, setLanguage] = useState('English');
  const [coarseArea, setCoarseArea] = useState('');
  const [alert, setAlert] = useState<AlertState>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { void loadSosPrefs().then(setPrefs); }, []);
  const updatePrefs = (next: SosConsentPrefs) => {
    setPrefs(next);
    void saveSosPrefs(next);
    if (next.helperAvailable) {
      void marketplaceApi.sosPresence({
        coarseArea: coarseArea.trim() || undefined,
        capabilities: next.helperStepIn ? ['talk_now', 'stay_on_phone', 'step_in_nearby'] : ['talk_now', 'stay_on_phone'],
        languages: [language], stepInConsent: next.helperStepIn, bypassQuietHours: next.bypassQuietHours,
        availableMinutes: 15,
      });
    } else {
      void marketplaceApi.sosPresenceOff();
    }
  };

  const ranked = useMemo(
    () => rankSosHelpers(SOS_PREVIEW_CANDIDATES, { need, language }),
    [need, language],
  );
  const waveHelpers = ranked.filter((h) => h.wave <= (alert?.wave ?? 1));

  const start = async () => {
    if (!prefs.shareCoarseArea || busy) return;
    setBusy(true);
    feedback('sos');
    const result = await marketplaceApi.sosAlert({
      scope: 'local_community', need, language,
      coarseArea: coarseArea.trim() || undefined,
      shareScope: 'coarse_only', consent: { coarseArea: true, exactLocation: false },
    }) as { id?: string; wave?: number; persisted?: boolean; source?: string };
    const live = result.persisted !== false && result.source !== 'local-fallback' && !!process.env.EXPO_PUBLIC_API_URL;
    setAlert({ id: result.id ?? 'local', wave: 1, live });
    setBusy(false);
    toast.show({
      title: live
        ? 'Asking the nearest opted-in helpers first. You stay in control.'
        : 'Preview matching — live nearby alerting is not connected yet. Crisis lines below are real.',
    });
  };

  const escalate = async () => {
    if (!alert || alert.wave >= 3) return;
    const wave = (alert.wave + 1) as SosWave;
    setAlert({ ...alert, wave });
    if (alert.live) await marketplaceApi.sosEscalate(alert.id);
  };

  const finish = async (safe: boolean) => {
    if (alert?.live) await (safe ? marketplaceApi.sosResolve(alert.id) : marketplaceApi.sosCancel(alert.id));
    setAlert(null);
    toast.show({ title: safe ? "We're glad you're safe. Rest now — no explanation needed." : 'Cancelled. Nothing more will be shared.' });
  };

  return (
    <GlassCard padding={16} radius="xl">
      <View style={{ gap: 12 }}>
        <View style={{ gap: 4 }}>
          <Text variant="overline" tone="accent">Nearest helper matching</Text>
          <Text variant="headline">You do not have to carry this alone</Text>
          <Text variant="body" tone="secondary">
            We ask the nearest opted-in helpers first, then widen gently only if nobody accepts.
            Exact location is never shared by default.
          </Text>
          <Text variant="footnote" tone="tertiary">
            In immediate danger, call your local emergency number first — peer support is not emergency care.
          </Text>
        </View>

        <SosWaveRings wave={alert?.wave ?? 1} active={!!alert} />
        <SectionHeader title="What would help right now?" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {NEEDS.map((n) => (
            <Chip key={n.id} testID={`sos-need-${n.id}`} label={n.label} selected={need === n.id} onPress={() => setNeed(n.id)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {LANGUAGES.map((l) => (
            <Chip key={l} testID={`sos-language-${l.toLowerCase()}`} label={l} selected={language === l} onPress={() => setLanguage(l)} />
          ))}
        </View>

        <TextField
          testID="sos-coarse-area-input"
          label="Coarse area (optional)"
          value={coarseArea}
          onChangeText={setCoarseArea}
          placeholder="Neighbourhood or city — never your exact address"
          helperText="Coarse only. Helpers first see need, language and distance band — not your name or exact place."
        />
        <Checkbox
          testID="sos-share-area-checkbox"
          checked={prefs.shareCoarseArea}
          onChange={(v) => updatePrefs({ ...prefs, shareCoarseArea: v })}
          label="Share my coarse area for this SOS only"
          description="It expires with the alert. Exact location needs a separate yes from you, after a match."
        />

        {!alert ? (
          <PrimaryButton
            testID="sos-ask-helpers"
            fullWidth icon="heart" title={busy ? 'Asking nearest helpers…' : 'Ask nearest helpers'}
            disabled={!prefs.shareCoarseArea || busy} onPress={() => void start()}
          />
        ) : (
          <Animated.View
            key={`sos-wave-${alert.wave}`}
            entering={entrance(0, reduceMotion)}
            exiting={exit(reduceMotion)}
            layout={layoutTransition(reduceMotion)}
            style={{ gap: 10 }}
          >
            <Text variant="bodyStrong">
              {SOS_WAVES[alert.wave].label} · wave {alert.wave} of 3 {alert.live ? '' : '(preview)'}
            </Text>
            <Text variant="body" tone="secondary">{SOS_WAVES[alert.wave].copy}</Text>
            <ListGroup>
              {waveHelpers.map((h, index) => (
                <Animated.View
                  key={h.id}
                  entering={entrance(index, reduceMotion)}
                  layout={layoutTransition(reduceMotion)}
                >
                <ListRow
                  title={`${h.displayName} · ${h.reasons[0]}`}
                  subtitle={h.reasons.slice(1).join(' · ') || 'Opted-in nearby helper'}
                  leading="people-outline" trailing="none"
                />
                </Animated.View>
              ))}
            </ListGroup>
            <Text variant="footnote" tone="tertiary">
              First accept locks the match; everyone else is thanked and released. Names and contact
              details unlock only after they accept and you confirm.
            </Text>
            {alert.wave < 3 ? (
              <SecondaryButton testID="sos-widen" fullWidth title="Widen the circle now" onPress={() => void escalate()} />
            ) : null}
            <SecondaryButton testID="sos-safe" fullWidth title="I'm safe now" onPress={() => void finish(true)} />
            <SecondaryButton testID="sos-cancel" fullWidth title="Cancel and share nothing more" onPress={() => void finish(false)} />
          </Animated.View>
        )}

        {onOpenCrisisLines ? (
          <SecondaryButton testID="sos-crisis-lines" fullWidth icon="call-outline" title="Crisis lines — real help now" onPress={onOpenCrisisLines} />
        ) : null}

        <SectionHeader title="Be a nearby helper (only if you choose)" />
        <ListGroup>
          <ListRow
            title="I'm available nearby"
            subtitle="Presence expires in 15 minutes unless you renew it. Coarse area only."
            switchValue={prefs.helperAvailable}
            onSwitchChange={(v) => updatePrefs({ ...prefs, helperAvailable: v, helperStepIn: v ? prefs.helperStepIn : false })}
          />
          <ListRow
            title="I can step in nearby"
            subtitle="Separate consent. You can always decline a request, no explanation needed."
            switchValue={prefs.helperStepIn}
            onSwitchChange={(v) => updatePrefs({ ...prefs, helperStepIn: v })}
          />
          <ListRow
            title="SOS may bypass quiet hours"
            subtitle="Only for nearby SOS requests you opted into."
            switchValue={prefs.bypassQuietHours}
            onSwitchChange={(v) => updatePrefs({ ...prefs, bypassQuietHours: v })}
          />
        </ListGroup>
        <Text variant="footnote" tone="secondary">Your kindness is enough. Availability is always your choice.</Text>
      </View>
    </GlassCard>
  );
}
