import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@isangha/ui';
import { BrandGradient } from '../brand/BrandGradient';
import { useTheme } from '../../lib/theme';

type Props = {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ title, body, actionLabel, onAction }: Props) {
  const { colors, fontSize, spacing } = useTheme();
  return (
    <View style={[styles.wrap, { padding: spacing.lg, gap: spacing.md }]}>
      <BrandGradient variant="rainbow" style={styles.art}>
        <Text style={styles.artEmoji}>🌊</Text>
      </BrandGradient>
      <Text style={{ fontFamily: 'Barlow_700Bold', fontSize: fontSize.heading4, color: colors.textPrimary }}>
        {title}
      </Text>
      <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, lineHeight: 22 }}>
        {body}
      </Text>
      {actionLabel && onAction ? <PrimaryButton title={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'stretch' },
  art: {
    height: 120,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artEmoji: { fontSize: 40 },
});