import { useEffect, useState } from 'react';
import { Keyboard, Platform, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { GlassSurface, PressableScale, Text, haptic, type IconName } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { useApp } from '../../lib/AppContext';
import { TAB_BAR_HEIGHT } from './layout';

export const TAB_ITEMS = [
  { name: 'home' as const, label: 'Home', icon: 'home-outline' as IconName, iconActive: 'home' as IconName },
  { name: 'rooms' as const, label: 'Rooms', icon: 'people-outline' as IconName, iconActive: 'people' as IconName },
  { name: 'feeds' as const, label: 'Feeds', icon: 'chatbubbles-outline' as IconName, iconActive: 'chatbubbles' as IconName },
  { name: 'account' as const, label: 'Account', icon: 'person-circle-outline' as IconName, iconActive: 'person-circle' as IconName },
];

export function GlassTabBar(props: BottomTabBarProps) {
  const { state, descriptors, emitter, navigateToTab } = props;
  const { colors, layout, radius, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const { pendingFeedbackSession } = useApp();
  const bottom = Math.max(insets.bottom - 6, 14);
  const lensX = useSharedValue(0);

  const onLayoutTab = (index: number, w: number) => {
    lensX.value = reduceMotion ? index * w : withSpring(index * w, { damping: 20, stiffness: 260, mass: 0.8 });
  };

  const lensStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: lensX.value }],
  }));

  const [kb, setKb] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'android') {
      const show = Keyboard.addListener('keyboardDidShow', () => setKb(true));
      const hide = Keyboard.addListener('keyboardDidHide', () => setKb(false));
      return () => {
        show.remove();
        hide.remove();
      };
    }
    return undefined;
  }, []);
  if (kb) return null;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: layout.tabBarSideInset, right: layout.tabBarSideInset, bottom, height: TAB_BAR_HEIGHT }}
    >
      <GlassSurface
        testID="glass-tab-bar"
        level="chrome"
        blur="chrome"
        radius="pill"
        elevation="e2"
        highlight
        padding={0}
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
          {state.routes
            .filter((r) => TAB_ITEMS.some((t) => t.name === r.name))
            .map((route, index) => {
              const item = TAB_ITEMS.find((t) => t.name === route.name)!;
              const focused = state.index === state.routes.indexOf(route);
              const badge = item.name === 'rooms' && pendingFeedbackSession != null;
              const label =
                badge && item.name === 'rooms'
                  ? 'Rooms, feedback pending'
                  : descriptors[route.key]?.options.title ?? item.label;
              return (
                <PressableScale
                  key={route.key}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: focused }}
                  accessibilityLabel={label}
                  onPress={() => {
                    haptic('selection');
                    const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                    if (!focused && !e.defaultPrevented) navigateToTab(route.key);
                  }}
                  onLayout={(ev) => onLayoutTab(index, ev.nativeEvent.layout.width)}
                  style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 2 }}
                >
                  {focused ? (
                    <Animated.View
                      style={[
                        {
                          position: 'absolute',
                          top: 6,
                          bottom: 6,
                          left: 4,
                          right: 4,
                          borderRadius: radius.pill,
                          backgroundColor: colors.accentSoft as string,
                          borderWidth: 1,
                          borderColor: colors.accentBorder as string,
                        },
                        lensStyle,
                      ]}
                    />
                  ) : null}
                  <Ionicons
                    name={focused ? item.iconActive : item.icon}
                    size={24}
                    color={focused ? (colors.textAccent as string) : (colors.textSecondary as string)}
                  />
                  {badge ? (
                    <View
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: '28%',
                        width: 8,
                        height: 8,
                        borderRadius: radius.xs,
                        backgroundColor: colors.accent as string,
                      }}
                    />
                  ) : null}
                  <Text variant="caption" tone={focused ? 'accent' : 'secondary'}>
                    {item.label}
                  </Text>
                </PressableScale>
              );
            })}
        </View>
      </GlassSurface>
    </View>
  );
}