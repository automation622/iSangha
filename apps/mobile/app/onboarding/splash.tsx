import { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { GlowOrb, Text, useTheme } from '@isangha/ui';
import { LogoMark } from '../../components/brand/LogoMark';
import { Screen } from '../../components/Screen';

export default function SplashScreen() {
  const router = useRouter();
  const { reduceMotion, immersive } = useTheme();
  const gone = useRef(false);
  const logoScale = useSharedValue(reduceMotion ? 1 : 0.92);
  const logoOpacity = useSharedValue(reduceMotion ? 1 : 0);

  const goNext = () => {
    if (gone.current) return;
    gone.current = true;
    router.replace('/onboarding/intro');
  };

  useEffect(() => {
    if (!reduceMotion) {
      logoScale.value = withTiming(1, { duration: 900 });
      logoOpacity.value = withTiming(1, { duration: 900 });
    }
    const t = setTimeout(goNext, 1800);
    return () => clearTimeout(t);
  }, [logoOpacity, logoScale, reduceMotion]);

  const logoAnim = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  return (
    <Screen header="none" background="immersive" scroll={false} showSos={false}>
      <Pressable
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        onPress={goNext}
        accessibilityRole="button"
        accessibilityLabel="iSangha. Unity in diversity, harmony in connection."
      >
        <Animated.View style={[{ alignItems: 'center' }, logoAnim]}>
          <View style={{ alignItems: 'center', justifyContent: 'center', width: 220, height: 220 }}>
            <GlowOrb size={220} mode="idle" tone="immersive" />
            <View style={{ position: 'absolute' }}>
              <LogoMark variant="onDark" size={72} />
            </View>
          </View>
          <Text
            variant="display"
            style={{ marginTop: 28, textAlign: 'center', color: immersive.text as string }}
          >
            iSangha
          </Text>
        </Animated.View>
        <Animated.View entering={reduceMotion ? undefined : FadeIn.delay(200).duration(600)} style={{ marginTop: 8 }}>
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