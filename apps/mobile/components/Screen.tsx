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
};

export function Screen({
  title,
  subtitle,
  children,
  showTabs,
  scroll = true,
  showSos = true,
}: Props) {
  const { colors, fontSize, spacing } = useTheme();
  const { refresh, celebration, dismissCelebration, activeCallSessionId } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const header = (
    <View style={[styles.header, { paddingHorizontal: spacing.md, paddingBottom: spacing.sm }]}>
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
  );

  const body = scroll ? (
    <ScrollView
      style={styles.body}
      contentContainerStyle={{ padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl }}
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
      {showSos ? <SosButton sessionId={activeCallSessionId ?? undefined} /> : null}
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
  body: { flex: 1 },
});