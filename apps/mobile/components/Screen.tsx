import { ReactNode, useCallback, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useRouter, useScrollToTop } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBackground, Text, type AuroraVariant } from '@isangha/ui';
import { useTheme } from '../lib/theme';
import { useApp } from '../lib/AppContext';
import { ScreenHeader } from './shell/ScreenHeader';
import { ActionBar } from './shell/ActionBar';
import { useTabBarClearance, useActionBarClearance } from './shell/layout';

export interface ScreenProps {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  largeTitle?: ReactNode;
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
  background?: AuroraVariant;
  keyboardAware?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  scrollRef?: React.RefObject<ScrollView | null>;
  testID?: string;
  children: ReactNode;
  /** @deprecated */
  sosPlacement?: 'top' | 'bottom';
}

export function Screen({
  title,
  subtitle,
  eyebrow,
  largeTitle,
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
  background = 'default',
  keyboardAware,
  contentStyle,
  scrollRef: scrollRefProp,
  children,
}: ScreenProps) {
  const { colors, layout } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { refresh } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [actionH, setActionH] = useState<number | undefined>();
  const innerRef = useRef<ScrollView | null>(null);
  const scrollRef = scrollRefProp ?? innerRef;
  // @ts-expect-error RN ScrollView ref matches scroll-to-top wrapper
  useScrollToTop(scrollRef);

  const headerMode = header ?? (showTabs ? 'large' : 'compact');
  const showBack = back ?? !showTabs;
  const onBack =
    typeof back === 'function'
      ? back
      : () => {
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)/rooms');
        };

  const tabClearance = useTabBarClearance();
  const actionClearance = useActionBarClearance(actionH);
  const padBottom = showTabs
    ? tabClearance + (footer ? (actionH || 72) + 12 : 0)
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

  const body = scroll ? (
    <ScrollView
      // @ts-expect-error scroll ref typing
      ref={scrollRef}
      testID="screen-scroll"
      style={styles.body}
      contentContainerStyle={[
        {
          paddingTop: insets.top + layout.navBarHeight + 16,
          paddingHorizontal: layout.gutter,
          paddingBottom: padBottom,
          gap: layout.contentGap,
        },
        contentStyle,
      ]}
      refreshControl={
        (refreshable ?? showTabs) ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onPull}
            tintColor={colors.textSecondary as string}
          />
        ) : undefined
      }
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
    >
      {headerMode === 'large' ? (
        <View style={{ paddingTop: 4, paddingBottom: 4 }}>
          {largeTitle ?? (
            <>
              {eyebrow ? (
                <Text variant="overline" tone="tertiary">
                  {eyebrow}
                </Text>
              ) : null}
              {title ? <Text variant="largeTitle">{title}</Text> : null}
              {subtitle ? (
                <Text variant="callout" tone="secondary">
                  {subtitle}
                </Text>
              ) : null}
            </>
          )}
        </View>
      ) : null}
      {children}
      <View testID="screen-scroll-end" style={{ height: 1 }} />
    </ScrollView>
  ) : (
    <View
      style={[
        styles.body,
        { padding: layout.gutter, paddingTop: insets.top + layout.navBarHeight + 16, paddingBottom: padBottom, gap: layout.contentGap },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  const shell = (
    <View style={[styles.root, { backgroundColor: colors.bg as string }]}>
      <AppBackground variant={background} />
      {body}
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
        />
      ) : null}
      {footer ? (
        <ActionBar onLayoutHeight={setActionH} aboveTabs={!!showTabs}>
          {footer}
        </ActionBar>
      ) : null}
    </View>
  );

  if (keyboardAware) {
    return (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {shell}
      </KeyboardAvoidingView>
    );
  }
  return shell;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1 },
});