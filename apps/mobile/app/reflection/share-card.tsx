import { useState } from 'react';
import { Image, Share, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Chip, PrimaryButton, SecondaryButton, Text } from '@isangha/ui';
import { Screen } from '../../components/Screen';
import { LogoMark } from '../../components/brand/LogoMark';
import { cinematic } from '../../lib/cinematic';
import { personalArtwork, useDayPhase } from '../../lib/dayPhase';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';
import { useToast } from '../../components/shell/Toast';
import { PinchZoom } from '../../components/motion/PinchZoom';

const STYLES = [
  { label: 'Personal', image: null },
  { label: 'Dawn', image: cinematic.heroDawn },
  { label: 'Dusk', image: cinematic.circleDusk },
  { label: 'Tea', image: cinematic.journalTea },
] as const;

/** Beautiful reflection share card — artwork, words, lotus. No counts, no clout. */
export default function ShareCard() {
  const params = useLocalSearchParams<{ text?: string; mood?: string }>();
  const router = useRouter();
  const { displayName } = useApp();
  const { phase, meta } = useDayPhase();
  const { reduceMotion, hero } = useTheme();
  const { show: showToast } = useToast();
  const [styleIdx, setStyleIdx] = useState(0);
  const text = params.text?.trim() || 'Today I choose one small kind thing, for myself and for someone else.';
  const mood = params.mood?.trim();
  const image = STYLES[styleIdx].image ?? personalArtwork(displayName, phase);

  const share = async () => {
    try {
      await Share.share({ message: `“${text}”\n— ${displayName} · iSangha\nTogether in Wisdom. Free forever, not-for-profit.` });
    } catch {
      showToast({ title: 'Sharing did not open here — your words are still yours' });
    }
  };

  return (
    <Screen entrance title="Share card" subtitle={`${meta.label} artwork, made for you`} back>
      <Animated.View entering={reduceMotion ? undefined : FadeInUp.springify().damping(18).stiffness(160)}>
        <PinchZoom>
        <View style={{ borderRadius: 32, overflow: 'hidden', minHeight: 440, backgroundColor: hero.surface, shadowColor: hero.shadow, shadowOpacity: hero.light ? 0.18 : 0.35, shadowRadius: 28, shadowOffset: { width: 0, height: 14 }, elevation: 10 }}>
          <Image source={image} style={{ position: 'absolute', width: '100%', height: '100%' }} resizeMode="cover" accessibilityLabel="Reflection artwork" />
          <LinearGradient colors={[...hero.scrim]} style={{ position: 'absolute', width: '100%', height: '100%' }} />
          <LinearGradient colors={[meta.gradient[0] + '55', 'transparent']} style={{ position: 'absolute', width: '100%', height: '45%' }} />
          <View style={{ flex: 1, padding: 28, justifyContent: 'space-between', minHeight: 440 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <LogoMark variant="glass" size={40} />
              <Text variant="overline" style={{ color: hero.text }}>{mood ? `Feeling ${mood}` : meta.label}</Text>
            </View>
            <View style={{ gap: 14 }}>
              <Text variant="title1" style={{ color: hero.text }}>“{text}”</Text>
              <Text variant="callout" style={{ color: hero.text }}>— {displayName}</Text>
              <Text variant="footnote" style={{ color: hero.text }}>iSangha · Together in Wisdom · Free forever</Text>
            </View>
          </View>
        </View>
        </PinchZoom>
      </Animated.View>

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {STYLES.map((s, i) => (
          <Chip key={s.label} label={s.label} selected={styleIdx === i} onPress={() => setStyleIdx(i)} />
        ))}
      </View>

      <PrimaryButton title="Share this reflection" onPress={share} />
      <SecondaryButton title="Share with your sangha" onPress={() => router.push('/feeds/create')} />
      <Text variant="footnote" tone="tertiary" align="center">
        Image export arrives with the native build; sharing sends your words with the iSangha invitation.
      </Text>
    </Screen>
  );
}
