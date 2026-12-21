import type { ReactNode } from 'react';
import { View, type ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, PressableScale, PrimaryButton, Text } from '@isangha/ui';
import { PIXEL } from '../../lib/cinematic';
import { useTheme } from '../../lib/theme';
import { StaggeredFadeIn } from '../motion/StaggeredFadeIn';
import { ParallaxImage } from '../motion/Parallax';
import { BlurUpImage } from '../motion/BlurUpImage';
import { SharedElementSource } from '../motion/SharedElement';
import { SkiaAurora, type AuroraVariant } from '../motion/SkiaAurora';

/**
 * Shared tab-hero height. Every tab opens with the same dark cinematic
 * hero (256pt, radius.xxl, 24pt padding) so switching tabs never shifts
 * the first screen's rhythm; detail screens keep their own heights.
 */
export const TAB_HERO_HEIGHT = 256;

/**
 * A3 Cinematic hero: full-bleed imagery, navy scrim, immersive type.
 *
 * Depth is layered, not flat: the outer view carries the navy shadow
 * (a shadow on the overflow-hidden clip view would be masked away on
 * iOS), the inner view clips the imagery and holds a 1px immersive
 * border plus a top sheen, so the hero reads as dark glass over the
 * aurora background in both colour schemes. Type is one hierarchy —
 * overline eyebrow, title1, callout subtitle — in sentence case, using
 * the immersive tones rather than ad-hoc whites. `height` is a minimum
 * so large text scaling grows the hero instead of clipping copy.
 * `align="center"` centres the stack (Coach orb); default anchors copy
 * to the bottom edge over the deepest scrim stop.
 */
export function CinematicHero({
  image,
  eyebrow,
  title,
  subtitle,
  height = PIXEL.heroHeight,
  align = 'end',
  aurora,
  children,
}: {
  image: ImageSourcePropType;
  eyebrow: string;
  title: string;
  subtitle?: string;
  height?: number;
  align?: 'end' | 'center';
  /** Signature aurora ribbons drifting over the imagery, under the scrim/copy. */
  aurora?: AuroraVariant;
  children?: ReactNode;
}) {
  const { radius, hero, colors } = useTheme();
  const centered = align === 'center';
  return (
    <StaggeredFadeIn index={0}>
      <View
        style={{
          minHeight: height,
          borderRadius: radius.xxl,
          backgroundColor: hero.surface,
          shadowColor: hero.shadow, shadowOpacity: hero.light ? 0.16 : 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 8,
        }}
      >
        <View
          style={{
            flex: 1,
            minHeight: height,
            borderRadius: radius.xxl,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: hero.border,
          }}
        >
          <ParallaxImage height={height}>
            <BlurUpImage source={image} priority="high" containerStyle={{ width: '100%', height: '100%' }} />
          </ParallaxImage>
          {aurora ? <SkiaAurora variant={aurora} /> : null}
          {/* Identity wash + scrim: ivory in Dawn Glass, navy/gold in
              Cinematic, phase-tinted in Dawn/Dusk, neutral in System. */}
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: hero.wash }} />
          <LinearGradient
            colors={[...hero.scrim]}
            locations={[0, 0.55, 1]}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          {/* Glass sheen along the top edge. */}
          <LinearGradient
            colors={[hero.light ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.14)', 'rgba(255,255,255,0)']}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 56 }}
            pointerEvents="none"
          />
          <View
            style={{
              flex: 1,
              justifyContent: centered ? 'center' : 'flex-end',
              alignItems: centered ? 'center' : 'stretch',
              padding: 24,
              gap: 6,
            }}
          >
            {/* Eyebrow on its own glass pill: small gold type over a pale
                photo was low-contrast in Dawn Glass even with the scrim. */}
            <View style={{ alignSelf: centered ? 'center' : 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: hero.chipBg, borderWidth: 1, borderColor: hero.chipBorder }}>
              <Text variant="overline" align={centered ? 'center' : 'left'} style={{ color: hero.eyebrow }}>
                {eyebrow}
              </Text>
            </View>
            <Text variant="title1" align={centered ? 'center' : 'left'} style={{ color: hero.text, textShadowColor: hero.light ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.60)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } }}>
              {title}
            </Text>
            {subtitle ? (
              <Text variant="callout" align={centered ? 'center' : 'left'} style={{ color: hero.textSecondary, textShadowColor: hero.light ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.55)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } }}>
                {subtitle}
              </Text>
            ) : null}
            {children ? (
              <View style={{ marginTop: 10, alignItems: centered ? 'center' : 'stretch' }}>
                {children}
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </StaggeredFadeIn>
  );
}

/** Imagery row card with press lift + haptic, staggered by index. */
export function CinematicRow({
  index,
  image,
  title,
  subtitle,
  meta,
  icon = 'chevron-forward',
  onPress,
}: {
  index: number;
  image: ImageSourcePropType;
  title: string;
  subtitle: string;
  meta?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const { colors, radius, hero } = useTheme();
  return (
    <StaggeredFadeIn index={index} animateExit>
      <SharedElementSource payload={{ image, title, subtitle }} onNavigate={onPress}>
        {(open) => (
      <PressableScale onPress={open} scaleTo={0.985} haptic="light" accessibilityRole="button" accessibilityLabel={[title, subtitle, meta].filter(Boolean).join('. ')}>
        <GlassCard padding={0} radius="xl">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 }}>
            <View style={{ width: PIXEL.rowThumb, height: PIXEL.rowThumb, borderRadius: radius.md, overflow: 'hidden', backgroundColor: hero.surface, borderWidth: 1, borderColor: hero.border }}>
              <BlurUpImage source={image} recyclingKey={`row:${title}`} containerStyle={{ width: '100%', height: '100%' }} />
              <LinearGradient colors={['transparent', hero.scrimSoft[1]]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text variant="headline" numberOfLines={1}>{title}</Text>
              <Text variant="footnote" tone="secondary" numberOfLines={2}>{subtitle}</Text>
              {meta ? <Text variant="caption" tone="accent">{meta}</Text> : null}
            </View>
            <Ionicons name={icon} size={20} color={colors.textTertiary as string} />
          </View>
        </GlassCard>
      </PressableScale>
        )}
      </SharedElementSource>
    </StaggeredFadeIn>
  );
}

/**
 * Designed empty state in cinematic glass. StaggeredFadeIn already
 * collapses to a static frame under reduced motion. The icon is
 * decorative; title/body carry the meaning for screen readers, and
 * the optional action is a full-size (48pt) PrimaryButton.
 */
export function CinematicEmpty({
  index = 1,
  title,
  body,
  icon = 'leaf-outline',
  actionLabel,
  onAction,
  liveRegion = 'polite',
}: {
  index?: number;
  title: string;
  body: string;
  icon?: keyof typeof Ionicons.glyphMap;
  actionLabel?: string;
  onAction?: () => void;
  liveRegion?: 'polite' | 'assertive' | 'none';
}) {
  const { colors } = useTheme();
  return (
    <StaggeredFadeIn index={index}>
      <GlassCard>
        <View
          accessibilityLiveRegion={liveRegion}
          style={{ alignItems: 'center', gap: 8, paddingVertical: 16, paddingHorizontal: 16 }}
        >
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Ionicons name={icon} size={28} color={colors.goldText as string} />
          </View>
          <Text variant="title3" align="center">{title}</Text>
          <Text variant="callout" tone="secondary" align="center">{body}</Text>
          {actionLabel && onAction ? (
            <View style={{ marginTop: 8 }}>
              <PrimaryButton title={actionLabel} onPress={onAction} />
            </View>
          ) : null}
        </View>
      </GlassCard>
    </StaggeredFadeIn>
  );
}

/** Designed error state: same glass, alert icon, assertive live region, retry. */
export function CinematicError({
  index = 1,
  title = 'Something went quiet',
  body = 'This could not load just now. Nothing is lost — try again in a moment.',
  onRetry,
  retryLabel = 'Try again',
}: {
  index?: number;
  title?: string;
  body?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <CinematicEmpty
      index={index}
      title={title}
      body={body}
      icon="cloud-offline-outline"
      actionLabel={onRetry ? retryLabel : undefined}
      onAction={onRetry}
      liveRegion="assertive"
    />
  );
}
