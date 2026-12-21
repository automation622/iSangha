import { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Image as ExpoImage } from 'expo-image';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { spring } from '../../lib/motion';
import { useTheme } from '../../lib/theme';

/**
 * Solid deep-navy (#0F1E4B) 1x1 blurhash. Every cinematic surface sits
 * on navy, so the placeholder is the same colour as the card behind it:
 * remote media fades up out of navy instead of flashing white/grey.
 * Pass a real per-image `blurhash` (computed at upload time) when the
 * backend supplies one — that is the full blur-up.
 */
export const NAVY_BLURHASH = '001y-O';

export interface BlurUpImageProps {
  source: ImageSourcePropType;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  resizeMode?: 'cover' | 'contain' | 'fill' | 'center' | 'repeat' | 'stretch';
  accessible?: boolean;
  accessibilityLabel?: string;
  onLoad?: () => void;
  /** Per-image blurhash from the server; defaults to solid navy. */
  blurhash?: string;
  /**
   * Identity of the image inside a recycled FlashList cell. Changing it
   * resets the view to the placeholder instead of flashing the previous
   * row's image. Defaults to the source URI / asset id.
   */
  recyclingKey?: string;
  priority?: 'low' | 'normal' | 'high';
}

function defaultRecyclingKey(source: ImageSourcePropType): string | undefined {
  if (typeof source === 'number') return `asset:${source}`;
  if (source && typeof source === 'object' && !Array.isArray(source) && 'uri' in source) {
    return source.uri;
  }
  return undefined;
}

/**
 * BlurUpImage — expo-image blur-up for cinematic imagery.
 *
 * expo-image (SDWebImage on iOS, Glide on Android) gives memory+disk
 * caching, blurhash placeholders, cross-dissolve transitions that skip
 * on cache hit, decode downscaling to the view size, and recyclingKey
 * support for FlashList cells. On top of that we keep the iSangha
 * settle: the image springs scale 1.06 -> 1 on the float spring as it
 * arrives, so heroes and cards feel like they exhale into place.
 *
 * Bundled assets resolve near-instantly (transition skips, settle is a
 * soft breath); remote practitioner/feed media gets the full blur-up.
 * Under Reduce Motion the image appears sharp with no scale travel
 * and no cross-dissolve.
 */
export function BlurUpImage({
  source,
  style,
  containerStyle,
  resizeMode = 'cover',
  accessible = false,
  accessibilityLabel,
  onLoad,
  blurhash = NAVY_BLURHASH,
  recyclingKey,
  priority = 'normal',
}: BlurUpImageProps) {
  const { reduceMotion, hero } = useTheme();
  const [loaded, setLoaded] = useState(false);
  const progress = useSharedValue(reduceMotion ? 1 : 0);
  const key = recyclingKey ?? defaultRecyclingKey(source);

  // Recycled cell showing a new image: replay the settle for it.
  useEffect(() => {
    setLoaded(false);
    progress.value = reduceMotion ? 1 : 0;
    return () => cancelAnimation(progress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: 1.06 - progress.value * 0.06 }],
  }));

  return (
    <View style={[{ overflow: 'hidden', backgroundColor: hero.surface }, containerStyle]}>
      <Animated.View style={[StyleSheet.absoluteFill, anim]}>
        <ExpoImage
          source={source as never}
          placeholder={{ blurhash }}
          placeholderContentFit="cover"
          contentFit={resizeMode === 'stretch' ? 'fill' : resizeMode === 'repeat' ? 'cover' : resizeMode === 'center' ? 'none' : resizeMode}
          transition={
            reduceMotion
              ? null
              : { duration: 320, timing: 'ease-out', skipOnCacheHit: 'all' }
          }
          cachePolicy="memory-disk"
          priority={priority}
          recyclingKey={key}
          accessible={accessible}
          accessibilityLabel={accessibilityLabel}
          accessibilityIgnoresInvertColors
          onLoad={() => {
            setLoaded(true);
            progress.value = reduceMotion ? 1 : withSpring(1, spring.float);
            onLoad?.();
          }}
          style={[StyleSheet.absoluteFill, style]}
        />
      </Animated.View>
      {/* Navy veil until first load so a slow remote image never shows
          a half-decoded frame over the placeholder. */}
      {!loaded && !reduceMotion ? (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(15,30,75,0.18)' }]} />
      ) : null}
    </View>
  );
}

/**
 * Prefetch remote image URLs into the memory+disk cache (e.g. the next
 * screen's practitioner photos). Bundled assets are skipped — they are
 * already on device and expo-image prefetch rejects catalog images.
 */
export async function prefetchImages(urls: readonly (string | null | undefined)[]): Promise<boolean> {
  const remote = urls.filter((u): u is string => !!u && /^https?:\/\//.test(u));
  if (remote.length === 0) return true;
  try {
    return await ExpoImage.prefetch(remote, 'memory-disk');
  } catch {
    return false;
  }
}
