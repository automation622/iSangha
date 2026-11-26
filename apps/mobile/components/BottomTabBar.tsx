import { usePathname, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { AnimatedPressable } from './motion/AnimatedPressable';
import { springSnappy } from '../lib/motion';
import { useTheme } from '../lib/theme';

const tabs = [
  { href: '/(tabs)/home', label: 'Home', icon: 'home-outline' as const, active: 'home' as const },
  { href: '/(tabs)/rooms', label: 'Rooms', icon: 'people-outline' as const, active: 'people' as const },
  { href: '/(tabs)/feeds', label: 'Feeds', icon: 'newspaper-outline' as const, active: 'newspaper' as const },
  { href: '/(tabs)/account', label: 'Account', icon: 'person-outline' as const, active: 'person' as const },
] as const;

function TabItem({
  href,
  label,
  icon,
  activeIcon,
  active,
}: {
  href: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  active: boolean;
}) {
  const router = useRouter();
  const { colors, fontSize, reduceMotion } = useTheme();
  const markerStyle = useAnimatedStyle(() => ({
    width: withSpring(active ? 40 : 0, springSnappy),
    opacity: active ? 1 : 0,
  }));

  return (
    <AnimatedPressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={() => router.push(href)}
      style={styles.item}
      haptic="light"
    >
      {!reduceMotion ? (
        <Animated.View
          style={[styles.marker, { backgroundColor: colors.actionPrimary }, markerStyle]}
        />
      ) : active ? (
        <View style={[styles.marker, { backgroundColor: colors.actionPrimary, width: 40 }]} />
      ) : (
        <View style={styles.markerSpacer} />
      )}
      <Ionicons name={active ? activeIcon : icon} size={22} color={active ? colors.actionPrimary : colors.textSecondary} />
      <Text
        maxFontSizeMultiplier={1.2}
        style={{
          fontFamily: active ? 'Barlow_600SemiBold' : 'Barlow_500Medium',
          fontSize: fontSize.caption,
          color: active ? colors.actionPrimary : colors.textSecondary,
        }}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

export function BottomTabBar() {
  const pathname = usePathname();
  const { colors, spacing } = useTheme();

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.navBar,
          borderTopColor: colors.border,
          paddingBottom: spacing.md,
          shadowColor: colors.textPrimary,
        },
      ]}
    >
      {tabs.map((tab) => (
        <TabItem
          key={tab.href}
          href={tab.href}
          label={tab.label}
          icon={tab.icon}
          activeIcon={tab.active}
          active={pathname.includes(tab.href.split('/').pop()!)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    minHeight: 56,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { height: -2, width: 0 },
    elevation: 8,
  },
  item: { alignItems: 'center', minWidth: 72, minHeight: 48, justifyContent: 'center', gap: 2 },
  marker: { height: 3, borderRadius: 2, marginBottom: 2 },
  markerSpacer: { height: 3, marginBottom: 2 },
});