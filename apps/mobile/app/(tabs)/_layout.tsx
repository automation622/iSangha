import { View } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';
import { useTheme } from '../../lib/theme';
import { GlassTabBar } from '../../components/shell/GlassTabBar';
import { LiveRoomPill } from '../../components/shell/LiveRoomPill';

export default function TabsLayout() {
  const { colors } = useTheme();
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
