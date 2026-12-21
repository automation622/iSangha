import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View, type LayoutChangeEvent } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { GhostButton, PrimaryButton, Text, useFrame } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { Screen } from '../../components/Screen';
import { SosButton } from '../../components/SosButton';
import { IntroArt } from '../../components/onboarding/IntroArt';
import { OnboardingScreenInset } from '../../components/onboarding/OnboardingScreenInset';
import { OnboardingTopBar } from '../../components/onboarding/OnboardingTopBar';

const slides = [
  {
    title: 'A small, free space to be heard',
    body: 'No feeds, no followers, no swiping — just calm circles when you need them.',
    primary: 'Continue',
    slide: 0 as const,
  },
  {
    title: 'Matched into capped rooms',
    body: 'Join live rooms of up to five people who get it. Reflect after each circle so everyone stays accountable.',
    primary: 'Continue',
    slide: 1 as const,
  },
  {
    title: 'Be seen, or just be heard',
    body: 'Video and audio when you want them. Camera stays off until you choose otherwise.',
    primary: 'Get started',
    slide: 2 as const,
  },
];

const COPY_MIN_HEIGHT = 176;

function ProgressDot({ active }: { active: boolean }) {
  const { colors, radius, motion, reduceMotion } = useTheme();
  const width = useSharedValue(active ? 24 : 8);

  useEffect(() => {
    width.value = reduceMotion
      ? active
        ? 24
        : 8
      : withSpring(active ? 24 : 8, motion.spring.snappy);
  }, [active, motion.spring.snappy, reduceMotion, width]);

  const style = useAnimatedStyle(() => ({
    width: width.value,
  }));

  return (
    <Animated.View
      style={[
        {
          height: 8,
          borderRadius: radius.sm,
          backgroundColor: active ? (colors.accent as string) : (colors.controlTrack as string),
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
}: {
  index: number;
  width: number;
  scrollX: SharedValue<number>;
  slide: (typeof slides)[number];
}) {
  const artStyle = useAnimatedStyle(() => {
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
    const x = width > 0 ? scrollX.value / width : index;
    const range = [index - 0.7, index, index + 0.7];
    return {
      opacity: interpolate(x, range, [0, 1, 0], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(x, range, [16, 0, -16], Extrapolation.CLAMP) }],
    };
  });

  const bodyStyle = useAnimatedStyle(() => {
    const x = width > 0 ? scrollX.value / width : index;
    const range = [index - 0.45, index, index + 0.45];
    return {
      opacity: interpolate(x, range, [0, 1, 0], Extrapolation.CLAMP),
      transform: [{ translateY: interpolate(x, range, [16, 0, -16], Extrapolation.CLAMP) }],
    };
  });

  return (
    <View style={{ width, alignItems: 'center', paddingTop: 32 }}>
      <Animated.View style={artStyle}>
        <IntroArt slide={slide.slide} />
      </Animated.View>
      <View style={{ marginTop: 32, gap: 12, maxWidth: 320, minHeight: COPY_MIN_HEIGHT }}>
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
        runOnJS(setIndex)(next);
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
          left={<GhostButton title="Skip" size="sm" onPress={() => router.push('/onboarding/signup')} />}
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
            <Slide key={slide.title} index={i} width={slideWidth} scrollX={scrollX} slide={slide} />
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
          <PrimaryButton title={slides[index]!.primary} size="lg" fullWidth onPress={onPrimary} />
          <GhostButton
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
