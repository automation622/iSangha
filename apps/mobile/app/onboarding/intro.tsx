import { useCallback, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { GhostButton, PrimaryButton, Text, useFrame } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { Screen } from '../../components/Screen';
import { SosButton } from '../../components/SosButton';
import { IntroArt } from '../../components/onboarding/IntroArt';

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

export default function IntroScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const { width } = useFrame();
  const scrollRef = useRef<{ scrollTo: (o: { x: number; animated?: boolean }) => void } | null>(null);
  const { colors, radius } = useTheme();

  const syncIndex = useCallback(
    (x: number) => {
      const next = Math.round(x / width);
      if (next >= 0 && next < slides.length) setIndex(next);
    },
    [width],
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
      // Snap without mid-scroll frames so titles never clip mid-sentence on video.
      scrollRef.current?.scrollTo({ x: next * width, animated: false });
      setIndex(next);
    } else {
      router.push('/onboarding/signup');
    }
  };

  return (
    <Screen header="none" background="onboarding" scroll={false} showSos={false}>
      <View style={{ flex: 1 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 52,
            width: '100%',
          }}
        >
          <View style={{ flex: 1, alignItems: 'flex-start' }}>
            <GhostButton title="Skip" size="sm" onPress={() => router.push('/onboarding/signup')} />
          </View>
          <SosButton />
        </View>

        <ScrollView
          // @ts-expect-error Expo Router / RN ScrollView ref typing
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          onMomentumScrollEnd={onMomentumEnd}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
          contentContainerStyle={{ alignItems: 'flex-start' }}
        >
          {slides.map((slide, i) => (
            <View
              key={slide.title}
              style={{ width, alignItems: 'center', paddingTop: 40, paddingHorizontal: 20 }}
            >
              <IntroArt slide={slide.slide} active={index === i} />
              <View style={{ marginTop: 32, gap: 12, maxWidth: 320, alignItems: 'center' }}>
                <Text variant="title1" style={{ textAlign: 'center' }}>
                  {slide.title}
                </Text>
                <Text variant="body" tone="secondary" style={{ textAlign: 'center' }}>
                  {slide.body}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: 20, paddingBottom: 24, paddingTop: 8, gap: 8 }}>
          <View
            style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 12 }}
            accessibilityRole="adjustable"
            accessibilityLabel={`Page ${index + 1} of 3`}
          >
            {slides.map((_, i) => (
              <View
                key={i}
                style={{
                  width: i === index ? 24 : 8,
                  height: 8,
                  borderRadius: radius.sm,
                  backgroundColor: i === index ? (colors.accent as string) : (colors.controlTrack as string),
                }}
              />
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
      </View>
    </Screen>
  );
}