import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBackground, GlassSurface, Text } from '@isangha/ui';
import { NAV_BAR_HEIGHT } from '../shell/layout';
import { useTheme } from '../../lib/theme';

export const HEADER_COLLAPSE = 80;

function useAndroidLegacyGlass(): boolean {
  return Platform.OS === 'android' && Platform.Version < 31;
}

/**
 * Shared collapsing large-title header for Account and Settings.
 * Header glass background opacity interpolates scrollY [0,80] -> [0,1];
 * large title fades/rises out, compact title crossfades in.
 * Reduce Motion: header bg fully present, large title stays, no compact swap.
 */
export function CollapsingHeader({
  title,
  headerLeft,
  headerRight,
  bottomPadding,
  children,
}: {
  title: string;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  bottomPadding: number;
  children: ReactNode;
}) {
  const { colors, layout, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const legacyGlass = useAndroidLegacyGlass();
  const scrollY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y;
    },
  });

  const largeTitleStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: 1, transform: [{ translateY: 0 }] };
    return {
      opacity: interpolate(scrollY.value, [0, HEADER_COLLAPSE], [1, 0], Extrapolation.CLAMP),
      transform: [
        {
          translateY: interpolate(scrollY.value, [0, HEADER_COLLAPSE], [0, -10], Extrapolation.CLAMP),
        },
      ],
    };
  });

  const compactTitleStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: 0 };
    return {
      opacity: interpolate(scrollY.value, [32, HEADER_COLLAPSE], [0, 1], Extrapolation.CLAMP),
    };
  });

  const headerBgStyle = useAnimatedStyle(() => {
    if (reduceMotion) return { opacity: 1 };
    return {
      opacity: interpolate(scrollY.value, [0, HEADER_COLLAPSE], [0, 1], Extrapolation.CLAMP),
    };
  });

  const padTop = insets.top + NAV_BAR_HEIGHT;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg as string }}>
      <AppBackground variant="default" />
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{
          paddingTop: padTop + 16,
          paddingHorizontal: layout.gutter,
          paddingBottom: bottomPadding,
          gap: layout.contentGap,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={largeTitleStyle}>
          <Text variant="largeTitle">{title}</Text>
        </Animated.View>
        {children}
      </Animated.ScrollView>
      <View
        pointerEvents="box-none"
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: padTop + 4, zIndex: 5 }}
      >
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, headerBgStyle]}
        >
          <GlassSurface
            level="chrome"
            blur={legacyGlass ? false : 'chrome'}
            radius={0}
            elevation="e0"
            padding={0}
            style={{
              flex: 1,
              backgroundColor: legacyGlass ? (colors.glassChromeSolid as string) : undefined,
            }}
          >
            <View style={{ flex: 1 }} />
          </GlassSurface>
        </Animated.View>
        <View
          pointerEvents="box-none"
          style={{
            flex: 1,
            paddingTop: insets.top,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 12,
            gap: 8,
          }}
        >
          <View style={{ width: 40, alignItems: 'flex-start' }}>{headerLeft}</View>
          <View style={{ flex: 1, alignItems: 'center' }} pointerEvents="none">
            <Animated.View style={compactTitleStyle}>
              <Text variant="headline" numberOfLines={1}>
                {title}
              </Text>
            </Animated.View>
          </View>
          <View style={{ width: 40, alignItems: 'flex-end' }}>{headerRight}</View>
        </View>
      </View>
    </View>
  );
}
