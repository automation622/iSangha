import { useMemo, useState } from 'react';
import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Chip, GlassCard, PressableScale, PrimaryButton, ProgressBar, Text } from '@isangha/ui';
import type { RoomMatch } from '@isangha/shared';
import { cinematic } from '../../lib/cinematic';
import type { Room } from '../../lib/seed';
import { useTheme } from '../../lib/theme';
import { explainMatch, LOCAL_CIRCLES, ritualForHour, type LocalCircle } from '../../lib/wow';

function useEntering(index = 0) {
  const { motion, reduceMotion } = useTheme();
  return reduceMotion ? undefined : FadeInUp.delay(Math.min(index, 5) * 40).springify()
    .damping(motion.spring.snappy.damping).stiffness(motion.spring.snappy.stiffness);
}

export function SoulSyncExplainCard({
  answers, room, match, index = 0, onOpenRoom,
}: {
  answers: Record<string, string>; room: Room; match?: RoomMatch | null; index?: number; onOpenRoom?: () => void;
}) {
  const entering = useEntering(index);
  const { colors, hero } = useTheme();
  const reasons = useMemo(() => explainMatch(answers, room, match), [answers, room, match]);
  return (
    <Animated.View entering={entering}>
      <GlassCard padding={0} radius="xl">
        <View style={{ height: 132, backgroundColor: hero.surface }} accessible={false}>
          <Image source={cinematic.roomCircle} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          <LinearGradient colors={[...hero.scrim]} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 }}>
            <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: hero.chipBg, borderWidth: 1, borderColor: hero.chipBorder }}><Text variant="overline" style={{ color: hero.eyebrow }}>Soul Sync · why this match</Text></View>
            <Text variant="title2" style={{ color: hero.text }}>{room.title}</Text>
            <Text variant="footnote" style={{ color: hero.textSecondary }}>
              {match ? `May fit you` : 'Matched by journey'} · chosen for shared ground, never popularity
            </Text>
          </View>
        </View>
        <View style={{ padding: 16, gap: 12 }}>
          {reasons.map((r) => (
            <View key={r.label} style={{ gap: 6 }} accessible accessibilityLabel={`${r.label}. ${r.detail}`}>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <View style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft as string }}>
                  <Ionicons name={r.icon as never} size={17} color={colors.textAccent as string} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="bodyStrong">{r.label}</Text>
                  <Text variant="footnote" tone="secondary">{r.detail}</Text>
                </View>
              </View>
              <ProgressBar value={r.strength} height={4} label={`${r.label} strength`} />
            </View>
          ))}
          <Text variant="footnote" tone="secondary">
            Small by design — rooms stay capped so every voice is heard. No following, no clout, no swiping:
            you meet here first, and 1-on-1 opens only when you both choose it.
          </Text>
          {onOpenRoom ? <PrimaryButton title="Open this room" icon="arrow-forward" onPress={onOpenRoom} /> : null}
        </View>
      </GlassCard>
    </Animated.View>
  );
}

const KIND_ICON: Record<LocalCircle['kind'], string> = {
  helper: 'heart-outline', room: 'people-outline', practitioner: 'leaf-outline',
};

export function LocalCirclesMap({ index = 0, onSos }: { index?: number; onSos?: () => void }) {
  const entering = useEntering(index);
  const { colors, hero } = useTheme();
  const [selected, setSelected] = useState<LocalCircle>(LOCAL_CIRCLES[0]!);
  return (
    <Animated.View entering={entering}>
      <GlassCard padding={0} radius="xl">
        <View style={{ padding: 16, paddingBottom: 8, gap: 4 }}>
          <Text variant="overline" tone="accent">Local circles · coarse distance only</Text>
          <Text variant="headline">Community around you</Text>
          <Text variant="footnote" tone="secondary">Rings are minutes away, not exact pins. Your location stays private.</Text>
        </View>
        <View
          accessible accessibilityLabel="Map-like view of nearby helpers, rooms and practitioners by minutes away"
          style={{ height: 260, marginHorizontal: 16, borderRadius: 24, overflow: 'hidden', backgroundColor: hero.surface }}
        >
          <Image source={cinematic.community} resizeMode="cover" accessible={false} style={{ position: 'absolute', width: '100%', height: '100%', opacity: 0.55 }} />
          <LinearGradient colors={['rgba(15,30,75,0.25)', 'rgba(15,30,75,0.78)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          {[210, 150, 90].map((size) => (
            <View key={size} pointerEvents="none" style={{
              position: 'absolute', width: size, height: size, borderRadius: size / 2,
              borderWidth: 1, borderColor: 'rgba(246,212,122,0.45)',
              left: '50%', top: '50%', marginLeft: -size / 2, marginTop: -size / 2,
            }} />
          ))}
          <View pointerEvents="none" style={{
            position: 'absolute', left: '50%', top: '50%', marginLeft: -22, marginTop: -22,
            width: 44, height: 44, borderRadius: 22, backgroundColor: '#F6D47A',
            alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#FFFFFF',
          }}>
            <Ionicons name="person" size={20} color="#0F1E4B" />
          </View>
          {LOCAL_CIRCLES.map((c) => {
            const active = selected.id === c.id;
            return (
              <PressableScale
                key={c.id} onPress={() => setSelected(c)} haptic="selection" scaleTo={0.92}
                accessibilityRole="button" accessibilityLabel={`${c.name}, about ${c.minutesAway} minutes away, ${c.can}`}
                accessibilityState={{ selected: active }}
                style={{ position: 'absolute', left: `${c.x}%`, top: `${c.y}%`, marginLeft: -22, marginTop: -22 }}
              >
                <View style={{
                  width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: active ? '#F6D47A' : 'rgba(255,255,255,0.92)',
                  borderWidth: active ? 3 : 1, borderColor: '#FFFFFF',
                }}>
                  <Ionicons name={KIND_ICON[c.kind] as never} size={19} color="#0F1E4B" />
                </View>
              </PressableScale>
            );
          })}
          <View pointerEvents="none" style={{ position: 'absolute', left: 12, bottom: 12, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(15,30,75,0.72)' }}>
            <Text variant="caption" style={{ color: hero.text }}>You · centre · rings ≈ 5 / 10 / 15 min</Text>
          </View>
        </View>
        <View style={{ padding: 16, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{selected.name}</Text>
              <Text variant="footnote" tone="secondary">{selected.can}</Text>
            </View>
            <Chip label={`~${selected.minutesAway} min`} variant="tag" selected />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {LOCAL_CIRCLES.map((c) => (
              <Chip key={c.id} label={c.name.split(' ')[0]!} selected={selected.id === c.id} onPress={() => setSelected(c)} />
            ))}
          </View>
          {onSos ? <PrimaryButton title="SOS — ask nearby community" icon="heart" onPress={onSos} /> : null}
          <Text variant="footnote" tone="tertiary">Demo circles until geo backend is live. In immediate danger, call your local emergency number first.</Text>
          <View style={{ height: 1, backgroundColor: colors.separator as string }} />
        </View>
      </GlassCard>
    </Animated.View>
  );
}

export function RitualCoachCard({
  index = 0, onUsePrompt,
}: { index?: number; onUsePrompt?: (prompt: string) => void }) {
  const entering = useEntering(index);
  const ritual = ritualForHour(new Date().getHours());
  const [choice, setChoice] = useState<string | null>(null);
  const { hero } = useTheme();
  return (
    <Animated.View entering={entering}>
      <GlassCard padding={0} radius="xl">
        <View style={{ height: 118, backgroundColor: hero.surface }} accessible={false}>
          <Image source={ritual.kind === 'morning' ? cinematic.yogaSunrise : cinematic.journalTea} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          <LinearGradient colors={[...hero.scrim]} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 14, gap: 4 }}>
            <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: hero.chipBg, borderWidth: 1, borderColor: hero.chipBorder }}><Text variant="overline" style={{ color: hero.eyebrow }}>{ritual.eyebrow} · AI coach</Text></View>
            <Text variant="title2" style={{ color: hero.text }}>{ritual.title}</Text>
          </View>
        </View>
        <View style={{ padding: 16, gap: 10 }}>
          <Text variant="callout" tone="secondary">{ritual.prompt}</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {ritual.suggestions.map((s) => (
              <Chip key={s} label={s} selected={choice === s} onPress={() => { setChoice(s); onUsePrompt?.(`${ritual.eyebrow}: ${s}`); }} />
            ))}
          </View>
          <PrimaryButton
            title={choice ? `${ritual.cta}: ${choice}` : ritual.cta}
            icon={ritual.kind === 'morning' ? 'sunny-outline' : 'moon-outline'}
            onPress={() => onUsePrompt?.(choice ? `${ritual.eyebrow}: ${choice}` : ritual.prompt)}
          />
          <Text variant="footnote" tone="tertiary">Coach remembers your journey privately. Share a summary with a practitioner only when you choose.</Text>
        </View>
      </GlassCard>
    </Animated.View>
  );
}
