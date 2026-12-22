// motion-lint-allow: rn-easing navigation transitionSpec wants the RN easing fn, not a Reanimated worklet
import { Animated, Easing, View } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';
import { useTheme } from '../../lib/theme';
import { GlassTabBar } from '../../components/shell/GlassTabBar';
import { LiveRoomPill } from '../../components/shell/LiveRoomPill';

/**
 * Material 3 fade-through for tab switches.
 *
 * `progress` is 0 for the active scene and ±1 for inactive scenes, animated
 * in parallel for every route. Mapping through |progress| makes the pattern
 * symmetric in both directions: the outgoing scene fades out over the first
 * 30% of the 300ms transition (90ms), the incoming scene stays transparent
 * and scaled to 0.92 until that point, then fades/scales in over the
 * remaining 210ms. Scenes never crossfade on top of each other.
 */
function fadeThroughInterpolator({
  current,
  reduceMotion,
}: {
  current: { progress: Animated.Value };
  reduceMotion: boolean;
}) {
  return {
    sceneStyle: {
      opacity: current.progress.interpolate({
        inputRange: [-1, -0.3, 0, 0.3, 1],
        outputRange: [0, 0, 1, 0, 0],
        extrapolate: 'clamp',
      }),
      transform: [
        {
          scale: reduceMotion
            ? 1
            : current.progress.interpolate({
                inputRange: [-1, -0.3, 0, 0.3, 1],
                outputRange: [0.92, 0.92, 1, 0.92, 0.92],
                extrapolate: 'clamp',
              }),
        },
      ],
    },
  };
}

export default function TabsLayout() {
  const { colors, motion, reduceMotion } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <GlassTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          lazy: true,
          freezeOnBlur: true,
          sceneStyle: { backgroundColor: colors.bg as string },
          sceneStyleInterpolator: ({ current }) =>
            fadeThroughInterpolator({ current, reduceMotion }),
          transitionSpec: {
            animation: 'timing',
            config: {
              duration: reduceMotion ? motion.duration.instant : motion.duration.fadeThrough,
              // M3 emphasized easing (design-tokens motion.easing.emphasized).
              easing: Easing.bezier(0.2, 0, 0, 1),
            },
          },
        }}
      >
        <Tabs.Screen name="rooms" options={{ title: 'Rooms' }} />
        <Tabs.Screen name="home" options={{ title: 'Today' }} />
        <Tabs.Screen name="feeds" options={{ title: 'Feeds' }} />
        <Tabs.Screen name="coach" options={{ title: 'Coach' }} />
        <Tabs.Screen name="account" options={{ title: 'Me' }} />
        <Tabs.Screen name="karma" options={{ href: null }} />
      </Tabs>
      <LiveRoomPill />
    </View>
  );
}
