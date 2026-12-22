import { View } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';
import { useTheme } from '../../lib/theme';
import { GlassTabBar } from '../../components/shell/GlassTabBar';
import { LiveRoomPill } from '../../components/shell/LiveRoomPill';

/**
 * Tab switches are not animated (expo-animation / Emil frequency gate):
 * tabs are peers seen 100+ times a day, so the scene swaps instantly
 * (`animation: 'none'`) and only the GlassTabBar pill springs — that pill
 * is the feedback. The old 300ms M3 fade-through + 0.92 scale taxed every
 * single switch and made the app feel slower than it is.
 */
export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <GlassTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: 'none',
          lazy: true,
          freezeOnBlur: true,
          sceneStyle: { backgroundColor: colors.bg as string },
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
