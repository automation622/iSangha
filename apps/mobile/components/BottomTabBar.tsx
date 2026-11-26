import { usePathname, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { AnimatedPressable } from './motion/AnimatedPressable';
import { springSnappy } from '../lib/motion';
import { useTheme } from '../lib/theme';

const tabs = [
  { href: '/(tabs)/home', label: 'Home' },
  { href: '/(tabs)/rooms', label: 'Rooms' },
  { href: '/(tabs)/feeds', label: 'Feeds' },
  { href: '/(tabs)/account', label: 'Account' },
] as const;

function TabItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  const router = useRouter();
  const { colors, fontSize, reduceMotion } = useTheme();
  const markerStyle = useAnimatedStyle(() => ({
    width: withSpring(active ? 51 : 0, springSnappy),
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
        <View style={[styles.marker, { backgroundColor: colors.actionPrimary, width: 51 }]} />
      ) : (
        <View style={styles.markerSpacer} />
      )}
      <Text
        maxFontSizeMultiplier={1.2}
        style={{
          fontFamily: active ? 'Barlow_600SemiBold' : 'Barlow_500Medium',
          fontSize: fontSize.caption,
          color: active ? colors.actionPrimary : colors.textPrimary,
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
        },
      ]}
    >
      {tabs.map((tab) => (
        <TabItem
          key={tab.href}
          href={tab.href}
          label={tab.label}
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
  },
  item: { alignItems: 'center', minWidth: 72, minHeight: 48, justifyContent: 'center', gap: 4 },
  marker: { height: 3, borderRadius: 2 },
  markerSpacer: { height: 3 },
});