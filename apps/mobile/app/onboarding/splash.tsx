import { useEffect, useRef } from 'react';
import { Image, Platform, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  FadeInUp,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Text, useTheme } from '@isangha/ui';
import { easeEnter } from '../../lib/motion';
import { LogoMark } from '../../components/brand/LogoMark';
import { SkiaLotusBloom } from '../../components/motion/SkiaLotusBloom';
import { SkiaAurora } from '../../components/motion/SkiaAurora';
import { Screen } from '../../components/Screen';

const AUTO_ADVANCE_MS = 1320;
const AUTO_ADVANCE_REDUCED_MS = 600;

export default function SplashScreen() {
  const router = useRouter();
  const { reduceMotion, immersive, motion } = useTheme();
  const gone = useRef(false);

  const logoScale = useSharedValue(reduceMotion ? 1 : 0.92);
  const logoOpacity = useSharedValue(reduceMotion ? 1 : 0);
  const markScale = useSharedValue(reduceMotion ? 1 : 0.6);
  const ring1 = useSharedValue(reduceMotion ? 1 : 0);
  const ring2 = useSharedValue(reduceMotion ? 1 : 0);
  const sweep = useSharedValue(reduceMotion ? 1 : 0);
  const load = useSharedValue(reduceMotion ? 1 : 0);

  const exitOpacity = useSharedValue(1);
  const exitScale = useSharedValue(1);
  const goNext = () => {
    if (gone.current) return;
    gone.current = true;
    if (reduceMotion) {
      router.replace('/onboarding/intro');
      return;
    }
    // Opacity owns the crossfade; a barely-there spring sink keeps the
    // hero from feeling like a hard cut while staying calm.
    exitScale.value = withSpring(0.985, motion.spring.gentle);
    exitOpacity.value = withTiming(0, { duration: 240, easing: easeEnter }, (finished) => {
      if (finished) scheduleOnRN(router.replace, '/onboarding/intro');
    });
  };

  useEffect(() => {
    if (Platform.OS === 'web') {
      router.prefetch('/onboarding/intro');
      router.prefetch('/onboarding/login');
    }
  }, [router]);

  useEffect(() => {
    if (!reduceMotion) {
      logoScale.value = withSpring(1, motion.spring.gentle);
      logoOpacity.value = withTiming(1, { duration: motion.duration.fast, easing: easeEnter });
      markScale.value = withDelay(80, withSpring(1, motion.spring.bouncy));
      // Signature geometry is spring-driven so it settles with the lotus
      // instead of running on a separate clock.
      ring1.value = withSpring(1, motion.spring.float);
      ring2.value = withDelay(240, withSpring(1, motion.spring.float));
      sweep.value = withDelay(120, withSpring(1, motion.spring.gentle));
      load.value = withSpring(1, motion.spring.float);
    }
    const t = setTimeout(goNext, reduceMotion ? AUTO_ADVANCE_REDUCED_MS : AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load, logoOpacity, logoScale, markScale, motion.spring.bouncy, motion.spring.float, motion.spring.gentle, reduceMotion, ring1, ring2, sweep]);

  const logoAnim = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const markAnim = useAnimatedStyle(() => ({
    transform: [{ scale: markScale.value }],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(ring1.value, [0, 1], [0.7, 1.5]) }],
    opacity: interpolate(ring1.value, [0, 1], [0.45, 0]),
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(ring2.value, [0, 1], [0.7, 1.5]) }],
    opacity: interpolate(ring2.value, [0, 1], [0.35, 0]),
  }));

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(sweep.value, [0, 1], [-180, 180]) },
      { rotate: '18deg' },
    ],
  }));

  const enter = (index: number) =>
    reduceMotion
      ? undefined
      : FadeInUp.delay(index * 40)
          .springify()
          .damping(motion.spring.snappy.damping)
          .stiffness(motion.spring.snappy.stiffness);

  const exitStyle = useAnimatedStyle(() => ({
    opacity: exitOpacity.value,
    transform: [{ scale: exitScale.value }],
  }));
  const loadStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: load.value }] }));

  return (
    <Screen header="none" background="immersive" scroll={false} showSos={false} contentInsets={false}>
      <Animated.View style={[{ flex: 1 }, exitStyle]}>
      <Pressable
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        onPress={goNext}
        accessibilityRole="button"
        accessibilityLabel="iSangha. Together in Wisdom" accessibilityHint="Tap to continue"
      >
        <Image source={require('../../assets/cinematic/splash-hero.webp')} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }} />
        <SkiaAurora variant="splash" />
        <LinearGradient colors={['rgba(6,12,38,0.25)','rgba(6,12,38,0.55)','rgba(6,12,38,0.88)']} locations={[0,0.55,1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        {Platform.OS !== 'web' ? (
          <View pointerEvents="none" style={{ position: 'absolute', alignSelf: 'center', top: '18%', width: 300, height: 300 }}>
            <SkiaLotusBloom size={300} />
          </View>
        ) : null}
        <Animated.View style={[{ alignItems: 'center' }, logoAnim]}>
          <View style={{ alignItems: 'center', justifyContent: 'center', width: 200, height: 200 }}>
            <Animated.View style={markAnim}><LogoMark size={132} /></Animated.View>

            <Animated.View
              pointerEvents="none"
              style={[
                {
                  position: 'absolute',
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  borderWidth: 1.5,
                  borderColor: 'rgba(255,255,255,0.4)',
                },
                ring1Style,
              ]}
            />
            <Animated.View
              pointerEvents="none"
              style={[
                {
                  position: 'absolute',
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.3)',
                },
                ring2Style,
              ]}
            />

            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                width: 220,
                height: 220,
                borderRadius: 110,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Animated.View style={[{ width: 120, height: 340 }, sweepStyle]}>
                <LinearGradient
                  colors={['transparent', 'rgba(255,255,255,0.22)', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ flex: 1 }}
                />
              </Animated.View>
            </View>

            {/* Single lotus: the hero bloom is the mark. No disc logo over it. */}
          </View>
          <Text
            variant="display"
            style={{ marginTop: 28, textAlign: 'center', color: immersive.text as string }}
          >
            iSangha
          </Text>
        </Animated.View>
        <Animated.View entering={enter(4)} style={{ marginTop: 8 }}>
          <Text
            variant="callout"
            style={{ textAlign: 'center', maxWidth: 280, color: immersive.textSecondary as string }}
          >
            Together in Wisdom
          </Text>
        </Animated.View>
        <View style={{ position: 'absolute', bottom: 56, alignSelf: 'center', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 140, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' }}>
            <Animated.View style={[{ height: 3, borderRadius: 2, backgroundColor: '#C9A227', transformOrigin: 'left' }, loadStyle]} />
          </View>
          <Text variant="footnote" style={{ color: 'rgba(255,255,255,0.75)' }}>One quiet moment…</Text>
        </View>
      </Pressable>
      </Animated.View>
    </Screen>
  );
}
