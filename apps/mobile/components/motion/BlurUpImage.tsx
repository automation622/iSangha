import { useState } from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageProps,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { spring } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

const AnimatedImage = Animated.createAnimatedComponent(Image);

/**
 * BlurUpImage — blur-up seam for cinematic imagery.
 *
 * Today: a navy placeholder with a blurred, slightly scaled copy of the
 * image that springs to sharp (blurRadius 18 -> 0, scale 1.06 -> 1,
 * opacity 0 -> 1 on the float spring) when the real image loads. Local
 * bundled assets resolve near-instantly, so this mostly reads as a soft
 * settle; remote practitioner/feed media gets the full blur-up.
 *
 * Seam: when expo-image lands in the dev build, swap the inner Image for
 * expo-image with `placeholder` (blurhash) + `transition` and keep this
 * API — call sites do not change. Until then no new dependency is added
 * and Expo Go keeps working.
 *
 * Under Reduce Motion the image appears sharp with no scale/blur travel.
 */
export function BlurUpImage({
  source,
  style,
  containerStyle,
  resizeMode = 'cover',
  accessible = false,
  accessibilityLabel,
  onLoad,
  ...rest
}: {
  source: ImageSourcePropType;
  style?: ImageProps['style'];
  containerStyle?: StyleProp<ViewStyle>;
  resizeMode?: ImageProps['resizeMode'];
  accessible?: boolean;
  accessibilityLabel?: string;
  onLoad?: ImageProps['onLoad'];
} & Omit<ImageProps, 'source' | 'style' | 'resizeMode' | 'accessible' | 'accessibilityLabel' | 'onLoad'>) {
  const { reduceMotion } = useTheme();
  const [loaded, setLoaded] = useState(false);
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  const anim = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 1.06 - progress.value * 0.06 }],
  }));

  return (
    <View style={[{ overflow: 'hidden', backgroundColor: '#0F1E4B' }, containerStyle]}>
      <AnimatedImage
        {...rest}
        source={source}
        resizeMode={resizeMode}
        resizeMethod="resize"
        fadeDuration={0}
        blurRadius={loaded || reduceMotion ? 0 : 18}
        accessible={accessible}
        accessibilityLabel={accessibilityLabel}
        accessibilityIgnoresInvertColors
        onLoad={(e) => {
          setLoaded(true);
          if (!reduceMotion) progress.value = withSpring(1, spring.float);
          else progress.value = 1;
          onLoad?.(e);
        }}
        style={[StyleSheet.absoluteFill, style, anim]}
      />
    </View>
  );
}
