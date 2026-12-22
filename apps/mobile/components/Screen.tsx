import { ReactNode, useCallback, useRef, useState } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedKeyboard, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useFocusEffect, useRouter, useScrollToTop } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBackground, PressableScale, Text, ThemeProvider as UIThemeProvider, type AuroraVariant } from '@isangha/ui';
import { useTheme } from '../lib/theme';
import { useApp } from '../lib/AppContext';
import { ScreenHeader } from './shell/ScreenHeader';
import { ActionBar } from './shell/ActionBar';
import { useTabBarClearance, useActionBarClearance } from './shell/layout';
import { useContentGutter } from '../lib/responsive';
import { ScreenScrollProvider } from './motion/Parallax';
import { LotusRefreshIndicator } from './motion/LotusRefresh';
import { useSharedElement } from './motion/SharedElement';
import { ScreenEntrance } from './motion/ScreenEntrance';
import { chromeScrollY } from '../lib/liquidChrome';

export interface ScreenProps {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  largeTitle?: ReactNode;
  /**
   * Dark cinematic hero rendered first in the scroll content. When set,
   * the large-title block is suppressed (the hero carries the title and
   * eyebrow) and the chrome keeps the compact title, so tab screens open
   * on imagery instead of a light title block above it.
   */
  hero?: ReactNode;
  header?: 'large' | 'compact' | 'none';
  back?: boolean | (() => void);
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  showSos?: boolean;
  sessionId?: string;
  showTabs?: boolean;
  scroll?: boolean;
  refreshable?: boolean;
  onRefresh?: () => Promise<void> | void;
  footer?: ReactNode;
  /**
   * Dock the footer in flow below the scroll body instead of floating it
   * over content. For chat composers: a floating composer covered the
   * first card's CTA (Coach "Reflect tonight") until the user scrolled.
   */
  footerDocked?: boolean;
  background?: AuroraVariant;
  keyboardAware?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: React.RefObject<ScrollView | null>;
  /**
   * Scroll offset owned by a VirtualList child on `scroll={false}`
   * screens. Header morph, hero parallax and liquid chrome read this
   * instead of the internal ScrollView, so a FlashList that owns its
   * own scrolling still drives the chrome in sync.
   */
  scrollOffset?: SharedValue<number>;
  testID?: string;
  children: ReactNode;
  /** Cascade children in on the float spring with exit/layout physics. */
  entrance?: boolean;
  /** When false, children supply safe-area/gutter (e.g. onboarding). */
  contentInsets?: boolean;
  /** @deprecated */
  sosPlacement?: 'top' | 'bottom';
}

export function Screen({
  title,
  subtitle,
  eyebrow,
  largeTitle,
  hero,
  header,
  back,
  headerLeft,
  headerRight,
  showSos = true,
  sessionId,
  showTabs,
  scroll = true,
  refreshable,
  onRefresh,
  footer,
  footerDocked = false,
  background = 'default',
  keyboardAware,
  contentStyle,
  scrollRef: scrollRefProp,
  scrollOffset,
  children,
  entrance = false,
  contentInsets = true,
}: ScreenProps) {
  const theme = useTheme();
  const { colors, layout } = theme;
  const immersive = background === 'immersive';
  const insets = useSafeAreaInsets();
  const gutter = useContentGutter();
  const router = useRouter();
  const { refresh, fetchError, clearFetchError } = useApp();
  const shared = useSharedElement();
  const [refreshing, setRefreshing] = useState(false);
  const [actionH, setActionH] = useState<number | undefined>();
  const innerRef = useRef<ScrollView | null>(null);
  const internalScrollY = useSharedValue(0);
  const scrollY = scrollOffset ?? internalScrollY;
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.value = e.contentOffset.y; chromeScrollY.value = e.contentOffset.y; });
  useFocusEffect(useCallback(() => { chromeScrollY.value = scrollY.value; }, [scrollY]));
  const scrollRef = scrollRefProp ?? innerRef;
  // @ts-expect-error RN ScrollView ref matches scroll-to-top wrapper
  useScrollToTop(scrollRef);

  const headerMode =
    hero && header !== 'none' ? 'compact' : (header ?? (showTabs ? 'large' : 'compact'));
  const showBack = back ?? !showTabs;
  const onBack =
    typeof back === 'function'
      ? back
      : () => {
          // Shared-element reverse when we arrived via a card expansion.
          shared.close(() => {
            if (router.canGoBack()) router.back();
            else router.replace('/(tabs)/rooms');
          });
        };

  const tabClearance = useTabBarClearance();
  const actionClearance = useActionBarClearance(actionH);
  // Exact chrome clearance: tabClearance already ends 24pt above the tab
  // bar; a footer ActionBar sits 8pt above the tab bar, so content needs
  // its measured height + 8 more — no clipped last card, no dead band.
  const padBottom = footerDocked
    ? 32
    : showTabs
      ? tabClearance + (footer ? (actionH || 88) + 8 : 0)
      : footer
        ? actionClearance
        : 32;

  const onPull = useCallback(async () => {
    setRefreshing(true);
    try {
      if (onRefresh) await onRefresh();
      else await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, refresh]);

  // Hero screens sit 12pt below the chrome; large-title screens keep 16.
  const headerChrome =
    headerMode === 'none' ? 0 : layout.navBarHeight + (hero ? 4 : 16);
  const topPad = contentInsets ? insets.top + headerChrome : 0;
  const horizontalPad = contentInsets ? gutter : 0;
  const bottomPad = contentInsets ? padBottom : 0;

  const body = scroll ? (
    <Animated.ScrollView
      onScroll={onScroll}
      scrollEventThrottle={16}
      // @ts-expect-error scroll ref typing
      ref={scrollRef}
      testID="screen-scroll"
      style={styles.body}
      contentContainerStyle={[
        {
          paddingTop: topPad,
          paddingHorizontal: horizontalPad,
          paddingBottom: bottomPad,
          gap: layout.contentGap,
          flexGrow: contentInsets ? undefined : 1,
        },
        contentStyle,
      ]}
      refreshControl={
        (refreshable ?? showTabs) ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onPull}
            tintColor="transparent"
            colors={['transparent']}
            progressBackgroundColor="transparent"
          />
        ) : undefined
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
    >
      {fetchError ? (
        <View accessibilityRole="alert" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 20, backgroundColor: colors.glassFillStrong as string, borderWidth: 1, borderColor: colors.glassBorder as string }}>
          <Text variant="footnote" style={{ flex: 1 }}>{fetchError}</Text>
          <PressableScale onPress={() => { clearFetchError(); void refresh(); }} accessibilityRole="button" accessibilityLabel="Retry" style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }}><Text variant="footnote" style={{ color: colors.goldText as string, fontWeight: '700' }}>Retry</Text></PressableScale>
        </View>
      ) : null}
      {hero ?? null}
      {headerMode === 'large' && !hero ? (
        <View style={{ paddingTop: 4, paddingBottom: 4, gap: 4 }}>
          {largeTitle ?? (
            <>
              {eyebrow ? (
                <Text variant="overline" tone={immersive ? 'immersiveTertiary' : 'tertiary'}>
                  {eyebrow}
                </Text>
              ) : null}
              {title ? (
                <Text variant="largeTitle" tone={immersive ? 'immersive' : 'primary'}>
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text variant="callout" tone={immersive ? 'immersiveSecondary' : 'secondary'}>
                  {subtitle}
                </Text>
              ) : null}
            </>
          )}
        </View>
      ) : null}
      {(refreshable ?? showTabs) ? <LotusRefreshIndicator refreshing={refreshing} scrollY={scrollY} /> : null}
      {entrance ? <ScreenEntrance>{children}</ScreenEntrance> : children}
      <View testID="screen-scroll-end" style={{ height: 1 }} />
    </Animated.ScrollView>
  ) : (
    <View
      style={[
        styles.body,
        {
          paddingHorizontal: horizontalPad,
          paddingTop: topPad,
          paddingBottom: bottomPad,
          gap: layout.contentGap,
        },
        contentStyle,
      ]}
    >
      {hero ?? null}
      {children}
    </View>
  );

  const shell = (
    <View style={[styles.root, { backgroundColor: immersive ? '#0A0F1E' : (colors.bg as string) }]}>
      <AppBackground variant={background} />
      <ScreenScrollProvider value={scrollY}>{body}</ScreenScrollProvider>
      {headerMode !== 'none' ? (
        <ScreenHeader
          title={title}
          showBack={!!showBack}
          onBack={onBack}
          headerLeft={headerLeft}
          headerRight={headerRight}
          showSos={showSos}
          sessionId={sessionId}
          compactTitleOpacity={headerMode === 'large' ? 0 : 1}
          scrollY={scrollY}
          immersive={immersive}
        />
      ) : null}
      {footer && footerDocked ? (
        <View
          style={{
            paddingHorizontal: horizontalPad,
            paddingTop: 8,
            // Sit 8pt above the floating tab bar; body shrinks to fit, so
            // the composer can never cover scroll content.
            paddingBottom: showTabs ? tabClearance - 16 : Math.max(insets.bottom, 12),
          }}
        >
          {footer}
        </View>
      ) : footer ? (
        <ActionBar onLayoutHeight={setActionH} aboveTabs={!!showTabs}>
          {footer}
        </ActionBar>
      ) : null}
    </View>
  );

  // Immersive screens are always dark glass: force the dark scheme for the
  // whole subtree so headings, cards, chips and controls below the hero
  // inherit light-on-navy contrast in every user theme (this is what made
  // Breathing/Sleep/Player headings black-on-navy in light mode).
  const themed = immersive ? (
    <UIThemeProvider mode="dark" onModeChange={theme.setMode}>
      {shell}
    </UIThemeProvider>
  ) : (
    shell
  );
  if (keyboardAware && Platform.OS !== 'web') {
    return <KeyboardLift>{themed}</KeyboardLift>;
  }
  return themed;
}

/**
 * UI-thread keyboard lift. The animated padding tracks the native keyboard
 * curve instead of the instant KeyboardAvoidingView squeeze.
 *
 * iOS: the window does not resize, so lift by the keyboard height above the
 * home-indicator inset, plus 16px breathing room while the keyboard is up.
 * Android: app.json sets softwareKeyboardLayoutMode "resize", so the window
 * already shrinks — adding padding here would double-lift, hence 0.
 */
function KeyboardLift({ children }: { children: ReactNode }) {
  const keyboard = useAnimatedKeyboard();
  const insets = useSafeAreaInsets();
  const bottomInset = insets.bottom;
  const style = useAnimatedStyle(() => {
    if (Platform.OS !== 'ios' || keyboard.height.value <= 0) {
      return { paddingBottom: 0 };
    }
    return { paddingBottom: Math.max(0, keyboard.height.value - bottomInset) + 16 };
  });
  return <Animated.View style={[{ flex: 1 }, style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1 },
});