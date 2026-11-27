import { StyleSheet, View } from 'react-native';
import { Text } from '@isangha/ui';
import Svg, { Circle, Path } from 'react-native-svg';
import { BrandGradient } from './BrandGradient';
import type { ArtVariant } from '../../lib/categoryArt';
import { useTheme } from '../../lib/theme';

type Props = {
  variant: ArtVariant;
  height?: number;
  label?: string;
};

function MiniIllustration({ variant }: { variant: ArtVariant }) {
  const { colors } = useTheme();
  const stroke = colors.textInverse as string;
  if (variant === 'practice' || variant === 'calm') {
    return (
      <Svg width={48} height={48} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={14} stroke={stroke} strokeWidth={2} fill="none" opacity={0.7} />
        <Circle cx={24} cy={24} r={6} fill={stroke} opacity={0.35} />
      </Svg>
    );
  }
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48">
      <Path
        d="M8 32 Q16 20 24 28 T40 18"
        stroke={stroke}
        strokeWidth={2.5}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={36} cy={16} r={4} fill={stroke} opacity={0.5} />
    </Svg>
  );
}

export function CardArtHeader({ variant, height = 88, label }: Props) {
  const { radius } = useTheme();
  return (
    <BrandGradient variant={variant} style={{ ...styles.header, height, borderRadius: radius.lg }}>
      <View style={styles.row}>
        <MiniIllustration variant={variant} />
        {label ? (
          <Text variant="footnote" tone="inverse" numberOfLines={1} style={styles.label}>
            {label}
          </Text>
        ) : null}
      </View>
    </BrandGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    justifyContent: 'flex-end',
    padding: 12,
    marginBottom: -8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { flex: 1, textAlign: 'right' },
});