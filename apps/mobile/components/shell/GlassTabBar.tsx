import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, View, type LayoutChangeEvent } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { GlassSurface, LiquidRim, PressableScale, Text, haptic, withAlpha, type IconName } from '@isangha/ui';
import { useTheme } from '../../lib/theme';
import { useApp } from '../../lib/AppContext';
import { TAB_BAR_HEIGHT } from './layout';
import { chromeScrollY, LIQUID } from '../../lib/liquidChrome';

export const TAB_ITEMS = [
  { name: 'rooms' as const, label: 'Rooms', icon: 'people-outline' as IconName, iconActive: 'people' as IconName },
  { name: 'home' as const, label: 'Today', icon: 'sunny-outline' as IconName, iconActive: 'sunny' as IconName },
  { name: 'feeds' as const, label: 'Feeds', icon: 'leaf-outline' as IconName, iconActive: 'leaf' as IconName },
  { name: 'coach' as const, label: 'Coach', icon: 'sparkles-outline' as IconName, iconActive: 'sparkles' as IconName },
  { name: 'account' as const, label: 'Me', icon: 'person-circle-outline' as IconName, iconActive: 'person-circle' as IconName },
];

const AnimatedText = Animated.createAnimatedComponent(Text);

function TabItem({
  item,
  focused,
  badge,
  label,
  onPress,
}: {
  item: (typeof TAB_ITEMS)[number];
  focused: boolean;
  badge: boolean;
  label: string;
  onPress: () => void;
}) {
  const { colors, motion, radius, reduceMotion } = useTheme();
  const iconScale = useSharedValue(1);
  const labelProgress = useSharedValue(focused ? 1 : 0);
  const wasFocused = useRef(focused);

  useEffect(() => {
    labelProgress.value = reduceMotion
      ? focused
        ? 1
        : 0
      : withTiming(focused ? 1 : 0, { duration: 160 });
    if (focused && !wasFocused.current && !reduceMotion) {
      iconScale.value = withSequence(
        withSpring(1.18, motion.spring.bouncy),
        withSpring(1, motion.spring.bouncy),
      );
    }
    wasFocused.current = focused;
  }, [focused, iconScale, labelProgress, motion.spring.bouncy, reduceMotion]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: reduceMotion ? 1 : interpolate(chromeScrollY.value, [LIQUID.shrinkStart, LIQUID.shrinkEnd], [1, 0.55], 'clamp'),
    transform: [{ translateY: reduceMotion ? 0 : interpolate(chromeScrollY.value, [LIQUID.shrinkStart, LIQUID.shrinkEnd], [0, -2], 'clamp') }],
    color: interpolateColor(
      labelProgress.value,
      [0, 1],
      [colors.textSecondary as string, colors.goldText as string],
    ),
  }));

  return (
    <PressableScale
      testID={`tab-${item.name}`}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      haptic="none"
      onPress={onPress}
      style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 1 }}
    >
      <Animated.View style={iconStyle}>
        <Ionicons
          name={focused ? item.iconActive : item.icon}
          size={21}
          color={focused ? colors.goldText as string : (colors.textSecondary as string)}
        />
      </Animated.View>
      {badge ? (
        <View
          style={{
            position: 'absolute',
            top: 6,
            right: '30%',
            width: 6,
            height: 6,
            borderRadius: radius.xs,
            backgroundColor: colors.goldText as string,
          }}
        />
      ) : null}
      <AnimatedText variant="caption" style={[labelStyle, { fontSize: 11, lineHeight: 13, letterSpacing: 0.2 }]}>
        {item.label}
      </AnimatedText>
    </PressableScale>
  );
}

export function GlassTabBar(props: BottomTabBarProps) {
  const { state, descriptors, emitter, navigateToTab } = props;
  const { colors, layout, motion, radius, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const { pendingFeedbackSession } = useApp();
  const bottom = Math.max(insets.bottom - 6, 14);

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

  const visibleRoutes = state.routes.filter((r) => TAB_ITEMS.some((t) => t.name === r.name));
  const focusedIndex = Math.max(
    0,
    visibleRoutes.findIndex((r) => state.index === state.routes.indexOf(r)),
  );

  // Measured sliding pill: one pill translates to the focused tab.
  const [barWidth, setBarWidth] = useState(0);
  const pillX = useSharedValue(0);
  const pillPlaced = useRef(false);
  const tabWidth = barWidth > 0 && visibleRoutes.length > 0 ? barWidth / visibleRoutes.length : 0;

  useEffect(() => {
    if (tabWidth === 0) return;
    const target = focusedIndex * tabWidth + LIQUID.tabInset;
    if (!pillPlaced.current || reduceMotion) {
      pillX.value = target;
      pillPlaced.current = true;
      return;
    }
    pillX.value = withSpring(target, motion.spring.snappy);
  }, [focusedIndex, motion.spring.snappy, pillX, reduceMotion, tabWidth]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
  }));
  // Liquid capsule: shrinks and settles toward the home indicator on scroll.
  const capsuleStyle = useAnimatedStyle(() => reduceMotion
    ? { transform: [{ scale: 1 }, { translateY: 0 }] }
    : {
        transform: [
          { scale: interpolate(chromeScrollY.value, [LIQUID.shrinkStart, LIQUID.shrinkEnd], [1, 0.93], 'clamp') },
          { translateY: interpolate(chromeScrollY.value, [LIQUID.shrinkStart, LIQUID.shrinkEnd], [0, 5], 'clamp') },
        ],
      });
  // Dimming: glass deepens over bright content so labels stay readable.
  const dimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(chromeScrollY.value, [0, LIQUID.shrinkEnd], [0, 0.22], 'clamp'),
  }));

  const onBarLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - barWidth) > 1) setBarWidth(w);
  };

  if (kb) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[{ position: 'absolute', left: layout.tabBarSideInset, right: layout.tabBarSideInset, bottom, height: TAB_BAR_HEIGHT }, capsuleStyle]}
    >
      <GlassSurface
        testID="glass-tab-bar"
        level="chrome"
        blur="chrome"
        radius={LIQUID.tabOuterRadius}
        elevation="e2"
        highlight
        padding={0}
        style={{ flex: 1 }}
      >
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: LIQUID.tabOuterRadius, backgroundColor: colors.navy as string }, dimStyle]} />
        <View
          onLayout={onBarLayout}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
        >
          {tabWidth > 0 ? (
            <Animated.View
              pointerEvents="none"
              style={[
                {
                  position: 'absolute',
                  top: 5,
                  bottom: 5,
                  left: 0,
                  width: tabWidth - LIQUID.tabInset * 2,
                  borderRadius: LIQUID.tabPillRadius,
                  backgroundColor: colors.goldSoft as string,
                  borderWidth: 1,
                  borderColor: withAlpha(colors.goldText as string, 0.45),
                },
                pillStyle,
              ]}
            >
              <LiquidRim radius={LIQUID.tabPillRadius} strength={0.85} />
            </Animated.View>
          ) : null}
          {visibleRoutes.map((route) => {
            const item = TAB_ITEMS.find((t) => t.name === route.name)!;
            const focused = state.index === state.routes.indexOf(route);
            const badge = item.name === 'rooms' && pendingFeedbackSession != null;
            const label =
              badge && item.name === 'rooms'
                ? 'Rooms, feedback pending'
                : descriptors[route.key]?.options.title ?? item.label;
            return (
              <TabItem
                key={route.key}
                item={item}
                focused={focused}
                badge={badge}
                label={label}
                onPress={() => {
                  haptic('selection');
                  const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!focused && !e.defaultPrevented) navigateToTab(route.key);
                }}
              />
            );
          })}
        </View>
      </GlassSurface>
    </Animated.View>
  );
}
