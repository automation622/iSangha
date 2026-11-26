import { ReactNode, useCallback, useState } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { BottomTabBar } from './BottomTabBar';
import { SosButton } from './SosButton';
import { useTheme } from '../lib/theme';
import { useApp } from '../lib/AppContext';
import { CelebrationOverlay } from './motion/CelebrationOverlay';

type Props = {
  title?: string;
  children: ReactNode;
  showTabs?: boolean;
  scroll?: boolean;
  subtitle?: string;
  showSos?: boolean;
  sosPlacement?: 'top' | 'bottom';
};

export function Screen({
  title,
  subtitle,
  children,
  showTabs,
  scroll = true,
  showSos = true,
  sosPlacement = 'top',
}: Props) {
  const { colors, fontSize, spacing } = useTheme();
  const { refresh, celebration, dismissCelebration, activeCallSessionId } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const headerSos = showSos && sosPlacement === 'top';

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const header = (
    <View
      style={[
        styles.header,
        {
          paddingHorizontal: spacing.md,
          paddingBottom: spacing.sm,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          {title ? (
            <Text
              accessibilityRole="header"
              maxFontSizeMultiplier={1.35}
              style={{
                fontFamily: 'Barlow_700Bold',
                fontSize: fontSize.heading3,
                color: colors.textPrimary,
              }}
            >
              {title}
            </Text>
          ) : null}
          {subtitle ? (
            <Text
              maxFontSizeMultiplier={1.3}
              style={{
                fontFamily: 'Barlow_400Regular',
                fontSize: fontSize.body,
                color: colors.textSecondary,
                marginTop: 4,
              }}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
        {headerSos ? (
          <View style={styles.headerSos}>
            <SosButton sessionId={activeCallSessionId ?? undefined} placement="top" variant="inline" />
          </View>
        ) : null}
      </View>
    </View>
  );

  const body = scroll ? (
    <ScrollView
      style={styles.body}
      contentContainerStyle={{
        padding: spacing.md,
        gap: spacing.md,
        paddingBottom: showTabs ? spacing.xxl + 24 : spacing.xxl,
      }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.actionPrimary} />
      }
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.body, { padding: spacing.md, gap: spacing.md }]}>{children}</View>
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.background }]} edges={['top']}>
      {Platform.OS === 'web' ? (
        <View style={styles.headerBlur}>{header}</View>
      ) : (
        <BlurView intensity={24} tint="default" style={styles.headerBlur}>
          {header}
        </BlurView>
      )}
      {body}
      {showSos && sosPlacement === 'bottom' ? (
        <SosButton sessionId={activeCallSessionId ?? undefined} placement="bottom" variant="floating" />
      ) : null}
      {showTabs ? <BottomTabBar /> : null}
      <CelebrationOverlay
        visible={celebration.visible}
        title={celebration.title}
        subtitle={celebration.subtitle}
        onDismiss={dismissCelebration}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBlur: { paddingTop: 8 },
  header: { paddingTop: 8 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: { flex: 1, minWidth: 0 },
  headerSos: { paddingTop: 2 },
  body: { flex: 1 },
});