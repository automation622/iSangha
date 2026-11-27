import { Image, View, type ViewStyle } from 'react-native';
import { GlassSurface } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export interface LogoMarkProps {
  size?: number;
  variant?: 'plain' | 'glass' | 'onDark';
  accessibilityLabel?: string;
  style?: ViewStyle;
}

export function LogoMark({
  size = 40,
  variant = 'plain',
  accessibilityLabel = 'iSangha',
  style,
}: LogoMarkProps) {
  const { colors } = useTheme();
  const image = (
    <Image
      source={require('../../assets/icon.png')}
      style={{ width: size, height: size, borderRadius: size * 0.22 }}
      accessibilityLabel={accessibilityLabel}
    />
  );
  if (variant === 'glass') {
    return (
      <GlassSurface level="strong" radius="pill" padding={2} style={style}>
        <View style={{ padding: 8 }}>{image}</View>
      </GlassSurface>
    );
  }
  if (variant === 'onDark') {
    return (
      <View
        style={[
          {
            width: size + 24,
            height: size + 24,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: (size + 24) / 2,
            backgroundColor: colors.glassFillSubtle as string,
          },
          style,
        ]}
      >
        {image}
      </View>
    );
  }
  return (
    <View style={[{ width: size, height: size }, style]}>
      {image}
    </View>
  );
}