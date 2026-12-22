import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Platform, View, type LayoutChangeEvent } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { GhostButton, PrimaryButton, Text, useFrame } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { easeStandard } from '../../lib/motion';
import { Screen } from '../../components/Screen';
import { SosButton } from '../../components/SosButton';
import { LogoMark } from '../../components/brand/LogoMark';
import { OnboardingScreenInset } from '../../components/onboarding/OnboardingScreenInset';
import { OnboardingTopBar } from '../../components/onboarding/OnboardingTopBar';

const slides = [
  {
    title: 'A small, free space to be heard',
    body: 'Just calm circles with a few kind people — come as you are, whenever you need company.',
    primary: 'Continue',
    slide: 0 as const,
  },
  {
    title: 'Small circles, chosen with care',
    body: 'Sit with up to five people who understand a little of what you carry. Afterwards, a short reflection helps everyone feel heard.',
    primary: 'Continue',
    slide: 1 as const,
  },
  {
    title: 'Be seen, or just be heard',
    body: 'Join by video or audio, as you prefer. Your camera stays off until you choose to turn it on.',
    primary: 'Begin where you are',
    slide: 2 as const,
  },
];

const COPY_MIN_HEIGHT = 152;

/**
 * Layered gradient orb art (replaces the old empty concentric rings).
 * Static by design — the slide's existing UI-thread parallax wrapper owns
 * all motion, so Reduce Motion simply shows this as-is. Fixed 240x240 box,
 * identical to the art it replaces, so there is no layout shift.
 * Depth comes from stacked layers: halo, offset crescent, gradient orb
 * with rim + soft shadow, glass core medallion, specular highlight, and
 * the clean LogoMark peak at the centre. Satellite dots tint/count vary
 * per slide (slide 2 = five dots, the capped room size).
 */
const INTRO_IMAGES = [
  require('../../assets/cinematic/sunrise.webp'),
  require('../../assets/cinematic/monastery.webp'),
  require('../../assets/cinematic/splash-hero.webp'),
];

function IntroOrbArt({ slide }: { slide: 0 | 1 | 2 }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: 340, height: 360, borderRadius: 32, overflow: 'hidden', shadowColor: colors.accent as string, shadowOffset: { width: 0, height: 18 }, shadowOpacity: 0.3, shadowRadius: 32, elevation: 12 }} accessible={false} importantForAccessibility="no-hide-descendants">
      <Image source={INTRO_IMAGES[slide]} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
      <LinearGradient colors={['transparent', 'rgba(6,12,38,0.45)']} locations={[0.55, 1]} style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }} />
      <View style={{ position: 'absolute', bottom: 16, alignSelf: 'center' }}>
        
      </View>
    </View>
  );
}

function ProgressDot({ active }: { active: boolean }) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  // Fixed 24px box; the dot grows via scaleX transform (no layout animation)
  // while colour crossfades over duration.fast (160ms).
  const progress = useSharedValue(active ? 1 : 0);
  const colorProgress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    progress.value = reduceMotion
      ? active
        ? 1
        : 0
      : withSpring(active ? 1 : 0, motion.spring.snappy);
    colorProgress.value = reduceMotion
      ? active
        ? 1
        : 0
      : withTiming(active ? 1 : 0, { duration: motion.duration.fast, easing: easeStandard });
  }, [active, colorProgress, motion.duration.fast, motion.spring.snappy, progress, reduceMotion]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 / 3 + progress.value * (2 / 3) }],
    backgroundColor: interpolateColor(
      colorProgress.value,
      [0, 1],
      [colors.controlTrack as string, colors.accent as string],
    ),
  }));

  return (
    <Animated.View
      style={[
        {
          width: 24,
          height: 8,
          borderRadius: radius.sm,
        },
        style,
      ]}
    />
  );
}

function Slide({
  index,
  width,
  scrollX,
  slide,
  reduceMotion,
}: {
  index: number;
  width: number;
  scrollX: SharedValue<number>;
  slide: (typeof slides)[number];
  reduceMotion: boolean;
}) {
  const artStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { transform: [{ translateY: 0 }, { scale: 1 }], opacity: 1 };
    }
    const x = width > 0 ? scrollX.value / width : index;
    const range = [index - 1, index, index + 1];
    return {
      transform: [
        { translateY: interpolate(x, range, [24, 0, -24], Extrapolation.CLAMP) },
        { scale: interpolate(x, range, [0.94, 1, 0.94], Extrapolation.CLAMP) },
      ],
      opacity: interpolate(x, range, [0.5, 1, 0.5], Extrapolation.CLAMP),
    };
  });

  const titleStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { opacity: 1, transform: [{ translateY: 0 }] };
    }
    const x = width > 0 ? scrollX.value / width : index;
    const range = [index - 0.7, index, index + 0.7];
    return {
      opacity: interpolate(x, range, [0, 1, 0], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(x, range, [16, 0, -16], Extrapolation.CLAMP) }],
    };
  });

  const bodyStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { opacity: 1, transform: [{ translateY: 0 }] };
    }
    const x = width > 0 ? scrollX.value / width : index;
    const range = [index - 0.45, index, index + 0.45];
    return {
      opacity: interpolate(x, range, [0, 1, 0], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(x, range, [16, 0, -16], Extrapolation.CLAMP) }],
    };
  });

  return (
    <View style={{ width, alignItems: 'center', paddingTop: 16 }}>
      <Animated.View style={artStyle}>
        <IntroOrbArt slide={slide.slide} />
      </Animated.View>
      <View style={{ marginTop: 24, gap: 12, maxWidth: 340, minHeight: COPY_MIN_HEIGHT, paddingHorizontal: 24, paddingVertical: 20, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.55)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' }}>
        <Animated.View style={titleStyle}>
          <Text variant="title1" style={{ textAlign: 'center' }}>
            {slide.title}
          </Text>
        </Animated.View>
        <Animated.View style={bodyStyle}>
          <Text variant="body" tone="secondary" style={{ textAlign: 'center' }}>
            {slide.body}
          </Text>
        </Animated.View>
      </View>
    </View>
  );
}

/**
 * Primary CTA whose label crossfades Continue <-> Begin where you are (160ms)
 * instead of swapping text instantly on the last slide.
 */
function IntroPrimaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { motion, reduceMotion } = useTheme();
  const [shown, setShown] = useState(label);
  const [previous, setPrevious] = useState<string | null>(null);
  const fade = useSharedValue(1);

  useEffect(() => {
    if (label === shown) return;
    if (reduceMotion) {
      setShown(label);
      setPrevious(null);
      fade.value = 1;
      return;
    }
    setPrevious(shown);
    setShown(label);
    fade.value = 0;
    fade.value = withTiming(1, { duration: motion.duration.fast, easing: easeStandard });
    const timer = setTimeout(() => setPrevious(null), motion.duration.fast);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, motion.duration.fast, reduceMotion]);

  const incomingStyle = useAnimatedStyle(() => ({ opacity: fade.value }));
  const outgoingStyle = useAnimatedStyle(() => ({ opacity: 1 - fade.value }));

  return (
    <View>
      {previous ? (
        <Animated.View
          style={[{ position: 'absolute', left: 0, right: 0, top: 0 }, outgoingStyle]}
          pointerEvents="none"
          accessibilityElementsHidden
        >
          <PrimaryButton title={previous} size="lg" fullWidth onPress={onPress} />
        </Animated.View>
      ) : null}
      <Animated.View style={incomingStyle}>
        <PrimaryButton testID="intro-primary" title={shown} size="lg" fullWidth onPress={onPress} />
      </Animated.View>
    </View>
  );
}

export default function IntroScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const frameWidth = useFrame().width;
  const [pageWidth, setPageWidth] = useState(0);
  const scrollRef = useRef<{ scrollTo: (o: { x: number; animated?: boolean }) => void } | null>(null);
  const { reduceMotion } = useTheme();
  const slideWidth = pageWidth > 0 ? pageWidth : frameWidth;
  const scrollX = useSharedValue(0);
  const lastIndex = useSharedValue(0);

  useEffect(() => {
    if (Platform.OS === 'web') {
      router.prefetch('/onboarding/login');
      router.prefetch('/onboarding/signup');
    }
  }, [router]);

  const onCarouselLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - pageWidth) > 0.5) setPageWidth(w);
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      'worklet';
      scrollX.value = e.contentOffset.x;
    },
  });

  useAnimatedReaction(
    () => (slideWidth > 0 ? Math.round(scrollX.value / slideWidth) : 0),
    (next) => {
      'worklet';
      if (next >= 0 && next < slides.length && next !== lastIndex.value) {
        lastIndex.value = next;
        scheduleOnRN(setIndex, next);
      }
    },
  );

  const onPrimary = useCallback(() => {
    if (index < slides.length - 1) {
      const next = index + 1;
      scrollRef.current?.scrollTo({ x: next * slideWidth, animated: !reduceMotion });
      setIndex(next);
    } else {
      router.push('/onboarding/signup');
    }
  }, [index, reduceMotion, router, slideWidth]);

  return (
    <Screen header="none" background="onboarding" scroll={false} showSos={false} contentInsets={false}>
      <OnboardingScreenInset>
        <OnboardingTopBar
          left={<GhostButton testID="intro-skip" title="Skip" size="sm" onPress={() => router.push('/onboarding/signup')} />}
          right={<SosButton />}
        />

        <Animated.ScrollView
          // @ts-expect-error Expo Router / RN ScrollView ref typing
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={onCarouselLayout}
          onScroll={onScroll}
          scrollEventThrottle={16}
          decelerationRate="fast"
          snapToInterval={slideWidth > 0 ? slideWidth : undefined}
          snapToAlignment="start"
          disableIntervalMomentum
          style={{ flex: 1 }}
          contentContainerStyle={{ alignItems: 'flex-start' }}
        >
          {slides.map((slide, i) => (
            <Slide key={slide.title} index={i} width={slideWidth} scrollX={scrollX} slide={slide} reduceMotion={reduceMotion} />
          ))}
        </Animated.ScrollView>

        <View style={{ paddingTop: 8, gap: 8 }}>
          <View
            style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 12 }}
            accessibilityRole="adjustable"
            accessibilityLabel={`Page ${index + 1} of 3`}
          >
            {slides.map((_, i) => (
              <ProgressDot key={i} active={i === index} />
            ))}
          </View>
          <IntroPrimaryButton label={slides[index]!.primary} onPress={onPrimary} />
          <GhostButton
            testID="intro-sign-in"
            title="I already have an account"
            size="md"
            fullWidth
            onPress={() => router.push('/onboarding/login')}
          />
        </View>
      </OnboardingScreenInset>
    </Screen>
  );
}
