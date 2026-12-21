import type { ReactNode } from 'react';
import { Image, Pressable, View, type ViewStyle } from 'react-native';
import { GlassSurface } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

export interface LogoMarkProps {
  size?: number;
  variant?: 'plain' | 'glass' | 'onDark' | 'splash';
  accessibilityLabel?: string;
  style?: ViewStyle;
  /** Long-press opens the Phase 1.10 demo menu when provided. */
  onLongPress?: () => void;
}

export function LogoMark({
  size = 40,
  variant = 'plain',
  accessibilityLabel = 'iSangha',
  style,
  onLongPress,
}: LogoMarkProps) {
  const { colors } = useTheme();
  const source =
    variant === 'splash'
      ? require('../../assets/splash-icon.png')
      : require('../../assets/icon.png');

  const image = (
    <Image
      source={source}
      resizeMode="contain"
      style={{
        width: size,
        height: size,
        borderRadius: variant === 'splash' ? 0 : size * 0.22,
      }}
      accessibilityLabel={accessibilityLabel}
    />
  );

  let mark: ReactNode;
  if (variant === 'splash') {
    mark = (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        {image}
      </View>
    );
  } else if (variant === 'glass') {
    mark = (
      <GlassSurface level="strong" radius="pill" padding={2} style={style}>
        <View style={{ padding: 8 }}>{image}</View>
      </GlassSurface>
    );
  } else if (variant === 'onDark') {
    mark = (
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
  } else {
    mark = (
      <View style={[{ width: size, height: size }, style]}>
        {image}
      </View>
    );
  }

  if (!onLongPress) return mark;

  return (
    <Pressable
      onLongPress={onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${accessibilityLabel}, long press for demo menu`}
      accessibilityHint="Opens the demo menu"
      delayLongPress={450}
    >
      {mark}
    </Pressable>
  );
}