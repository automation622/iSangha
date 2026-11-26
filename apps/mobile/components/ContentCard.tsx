import React, { ReactNode } from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';
import { useTheme } from '../lib/theme';

type Props = {
  title: string;
  subtitle?: string;
  meta?: string;
  sharedTag?: string;
  right?: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  children?: ReactNode;
};

export function ContentCard({
  title,
  subtitle,
  meta,
  sharedTag,
  right,
  children,
  style,
}: Props) {
  const { colors, fontSize, spacing, radius } = useTheme();
  return (
    <Animated.View
      sharedTransitionTag={sharedTag}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.md,
          shadowColor: colors.textPrimary,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            maxFontSizeMultiplier={1.3}
            style={{
              fontFamily: 'Barlow_600SemiBold',
              fontSize: fontSize.bodyLarge,
              color: colors.textPrimary,
            }}
          >
            {title}
          </Text>
          {subtitle ? (
            <Text
              maxFontSizeMultiplier={1.3}
              style={{ fontFamily: 'Barlow_400Regular', fontSize: fontSize.body, color: colors.textSecondary }}
            >
              {subtitle}
            </Text>
          ) : null}
          {meta ? (
            <Text style={{ fontFamily: 'Barlow_500Medium', fontSize: fontSize.caption, color: colors.actionPrimary }}>
              {meta}
            </Text>
          ) : null}
        </View>
        {right}
      </View>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    minHeight: 48,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});