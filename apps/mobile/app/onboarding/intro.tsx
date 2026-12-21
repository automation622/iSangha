import { useCallback, useEffect, useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeIn,
  SlideInRight,
  SlideOutLeft,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { easeStandard } from '../../lib/motion';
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

function ProgressDot({ active }: { active: boolean }) {
  const { colors, radius, reduceMotion } = useTheme();
  const width = useSharedValue(active ? 24 : 8);

  useEffect(() => {
    width.value = reduceMotion
      ? active
        ? 24
        : 8
      : withTiming(active ? 24 : 8, {
          duration: 240,
          easing: easeStandard,
        });
  }, [active, reduceMotion, width]);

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

export default function IntroScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const frameWidth = useFrame().width;
  const [pageWidth, setPageWidth] = useState(0);
  const scrollRef = useRef<{ scrollTo: (o: { x: number; animated?: boolean }) => void } | null>(null);
  const { reduceMotion } = useTheme();
  const slideWidth = pageWidth > 0 ? pageWidth : frameWidth;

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

  const syncIndex = useCallback(
    (x: number) => {
      if (slideWidth <= 0) return;
      const next = Math.round(x / slideWidth);
      if (next >= 0 && next < slides.length) setIndex(next);
    },
    [slideWidth],
  );

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    syncIndex(e.nativeEvent.contentOffset.x);
  };

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    syncIndex(e.nativeEvent.contentOffset.x);
  };

  const onPrimary = () => {
    if (index < slides.length - 1) {
      const next = index + 1;
      scrollRef.current?.scrollTo({ x: next * slideWidth, animated: !reduceMotion });
      setIndex(next);
    } else {
      router.push('/onboarding/signup');
    }
  };

  const entering = reduceMotion ? FadeIn.duration(90) : SlideInRight.duration(260);
  const exiting = reduceMotion ? undefined : SlideOutLeft.duration(260);

  return (
    <Screen header="none" background="onboarding" scroll={false} showSos={false} contentInsets={false}>
      <OnboardingScreenInset>
        <OnboardingTopBar
          left={<GhostButton title="Skip" size="sm" onPress={() => router.push('/onboarding/signup')} />}
          right={<SosButton />}
        />

        <ScrollView
          // @ts-expect-error Expo Router / RN ScrollView ref typing
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={onCarouselLayout}
          onScroll={onScroll}
          onMomentumScrollEnd={onMomentumEnd}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
          contentContainerStyle={{ alignItems: 'flex-start' }}
        >
          {slides.map((slide, i) => (
            <View
              key={slide.title}
              style={{ width: slideWidth, alignItems: 'center', paddingTop: 32 }}
            >
              <IntroArt slide={slide.slide} active={index === i} />
              {index === i ? (
                <Animated.View
                  key={`copy-${i}`}
                  entering={entering}
                  exiting={exiting}
                  style={{ marginTop: 32, gap: 12, maxWidth: 320, alignItems: 'center' }}
                >
                  <Text variant="title1" style={{ textAlign: 'center' }}>
                    {slide.title}
                  </Text>
                  <Text variant="body" tone="secondary" style={{ textAlign: 'center' }}>
                    {slide.body}
                  </Text>
                </Animated.View>
              ) : (
                <View style={{ marginTop: 32, gap: 12, maxWidth: 320, alignItems: 'center', opacity: 0 }}>
                  <Text variant="title1" style={{ textAlign: 'center' }}>
                    {slide.title}
                  </Text>
                </View>
              )}
            </View>
          ))}
        </ScrollView>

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
          <PrimaryButton
            title={slides[index].primary}
            size="lg"
            fullWidth
            onPress={onPrimary}
          />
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