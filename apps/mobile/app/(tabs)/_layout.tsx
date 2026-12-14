import { Tabs } from 'expo-router/js-tabs';
import { useTheme } from '../../lib/theme';
import { GlassTabBar } from '../../components/shell/GlassTabBar';

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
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
      <Tabs.Screen name="coach" options={{ title: 'Coach' }} />
      <Tabs.Screen name="account" options={{ title: 'Me' }} />
      <Tabs.Screen name="home" options={{ href: null, title: 'Home' }} />
      <Tabs.Screen name="feeds" options={{ href: null, title: 'Feeds' }} />
      <Tabs.Screen name="karma" options={{ href: null }} />
    </Tabs>
  );
}
