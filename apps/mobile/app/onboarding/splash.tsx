import { useEffect, useRef } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { GlowOrb, Text, useTheme } from '@isangha/ui';
import { easeEnter } from '../../lib/motion';
import { LogoMark } from '../../components/brand/LogoMark';
import { Screen } from '../../components/Screen';

const BLOOM_MS = 420;
const TAGLINE_DELAY_MS = 160;
const TAGLINE_MS = 260;
const AUTO_ADVANCE_MS = 1200;

export default function SplashScreen() {
  const router = useRouter();
  const { reduceMotion, immersive } = useTheme();
  const gone = useRef(false);
  const logoScale = useSharedValue(reduceMotion ? 1 : 0.9);
  const logoOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const bloomLayer = useSharedValue(reduceMotion ? 1 : 0.88);

  const goNext = () => {
    if (gone.current) return;
    gone.current = true;
    router.replace('/onboarding/intro');
  };

  useEffect(() => {
    if (Platform.OS === 'web') {
      router.prefetch('/onboarding/intro');
      router.prefetch('/onboarding/login');
    }
  }, [router]);

  useEffect(() => {
    if (!reduceMotion) {
      logoScale.value = withTiming(1, { duration: BLOOM_MS, easing: easeEnter });
      logoOpacity.value = withTiming(1, { duration: BLOOM_MS, easing: easeEnter });
      bloomLayer.value = withTiming(1, { duration: BLOOM_MS, easing: easeEnter });
    }
    const t = setTimeout(goNext, reduceMotion ? 600 : AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [bloomLayer, logoOpacity, logoScale, reduceMotion]);

  const logoAnim = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value * bloomLayer.value }],
    opacity: logoOpacity.value,
  }));

  return (
    <Screen header="none" background="immersive" scroll={false} showSos={false} contentInsets={false}>
      <Pressable
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        onPress={goNext}
        accessibilityRole="button"
        accessibilityLabel="iSangha. Unity in diversity, harmony in connection."
      >
        <Animated.View style={[{ alignItems: 'center' }, logoAnim]}>
          <View style={{ alignItems: 'center', justifyContent: 'center', width: 220, height: 220 }}>
            <GlowOrb size={220} mode="idle" tone="immersive" />
            <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
              <LogoMark variant="splash" size={80} />
            </View>
          </View>
          <Text
            variant="display"
            style={{ marginTop: 28, textAlign: 'center', color: immersive.text as string }}
          >
            iSangha
          </Text>
        </Animated.View>
        <Animated.View
          entering={
            reduceMotion
              ? undefined
              : FadeIn.delay(TAGLINE_DELAY_MS).duration(TAGLINE_MS)
          }
          style={{ marginTop: 8 }}
        >
          <Text
            variant="callout"
            style={{ textAlign: 'center', maxWidth: 280, color: immersive.textSecondary as string }}
          >
            Unity in diversity, harmony in connection
          </Text>
        </Animated.View>
      </Pressable>
    </Screen>
  );
}