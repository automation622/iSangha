import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { entrance, exit, layoutTransition, popEntrance } from '../../lib/motion';
import { PressableScale, Text } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { useAnimationActive } from '../../lib/useAnimationActive';
import { CAPTION_LANGUAGES, DEMO_CAPTIONS } from '../../lib/wow';

/**
 * Live captions + translation overlay for the call screen.
 * Demo lines rotate until the LiveKit transcription track (Phase B/C)
 * feeds real captions through the same UI.
 */
export function LiveCaptions({ visible }: { visible: boolean }) {
  const { reduceMotion } = useTheme();
  const animActive = useAnimationActive();
  const [lang, setLang] = useState<string>('en');
  const [ix, setIx] = useState(0);

  useEffect(() => {
    if (!visible || reduceMotion || !animActive) return undefined;
    const id = setInterval(() => setIx((i) => (i + 1) % DEMO_CAPTIONS.length), 4200);
    return () => clearInterval(id);
  }, [animActive, visible, reduceMotion]);

  if (!visible) return null;
  const line = DEMO_CAPTIONS[ix]!;
  const translated = line.translations[lang] ?? line.original;

  return (
    <Animated.View
      entering={entrance(0, reduceMotion)}
      exiting={exit(reduceMotion)}
      layout={layoutTransition(reduceMotion)}
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 16, right: 16, bottom: 176, zIndex: 7, alignItems: 'center', gap: 8 }}
    >
      <Animated.View
        key={`${ix}-${lang}`}
        entering={popEntrance(reduceMotion)}
        layout={layoutTransition(reduceMotion)}
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`Demo caption preview, ${line.speaker}: ${translated}`}
        style={{
          maxWidth: 520, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 20,
          backgroundColor: 'rgba(10,15,30,0.82)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
          gap: 4, alignItems: 'center',
        }}
      >
        <Text variant="caption" style={{ color: '#F6D47A' }}>
          {line.speaker} · demo captions preview{lang !== 'en' ? ' · translated' : ''}
        </Text>
        <Text variant="headline" align="center" style={{ color: '#FFFFFF' }}>{translated}</Text>
        {lang !== 'en' ? (
          <Text variant="caption" align="center" style={{ color: 'rgba(255,255,255,0.72)' }}>{line.original}</Text>
        ) : null}
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup" accessibilityLabel="Caption language">
        {CAPTION_LANGUAGES.map((l) => {
          const active = lang === l.code;
          return (
            <PressableScale
              scaleTo={0.96}
              haptic="selection"
              key={l.code}
              accessibilityRole="radio"
              accessibilityLabel={`Captions in ${l.label}`}
              accessibilityState={{ selected: active }}
              onPress={() => setLang(l.code)}
              hitSlop={6}
              style={{
                minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 999,
                backgroundColor: active ? '#F6D47A' : 'rgba(15,30,75,0.72)',
                borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
              }}
            >
              <Text variant="caption" style={{ color: active ? '#0F1E4B' : '#FFFFFF' }}>{l.label}</Text>
            </PressableScale>
          );
        })}
      </View>
    </Animated.View>
  );
}
