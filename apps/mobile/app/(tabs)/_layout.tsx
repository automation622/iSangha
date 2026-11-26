import { Stack } from 'expo-router';

/** Tab screens use custom BottomTabBar inside Screen for thumb-zone layout. */
export default function TabsLayout() {
  return <Stack screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }} />;
}