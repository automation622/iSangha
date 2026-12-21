import { type ReactNode } from 'react';
import { Image, View, type ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { GlassCard, IconButton, Text } from '@isangha/ui';
import { Screen } from '../Screen';
import { SosButton } from '../SosButton';
import { OnboardingScreenInset } from './OnboardingScreenInset';
import { OnboardingTopBar } from './OnboardingTopBar';
import { ONBOARDING_SECTION_GAP, ONBOARDING_TITLE_BLOCK_GAP } from './onboardingChrome';
import { StaggeredFadeIn } from '../motion/StaggeredFadeIn';
import { PIXEL } from '../../lib/cinematic';
import { useContentGutter } from '../../lib/responsive';
import { useTheme } from '../../lib/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface OnboardingLayoutProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  back?: boolean;
  topRight?: ReactNode;
  art?: ReactNode;
  /** A3 Cinematic dark hero pinned to the top; glass card overlaps it. */
  heroImage?: ImageSourcePropType;
  heroHeight?: number;
  heroChips?: string[];
  /** @deprecated kept for compatibility */
  variant?: 'light' | 'navy';
}

/**
 * Auth/onboarding shell.
 *
 * Cinematic mode (login / signup / verify): a dark imagery hero owns the
 * top of the screen — back/SOS chrome floats on the scrim, eyebrow +
 * title + subtitle anchor to the hero's bottom edge, and the strong-glass
 * form card overlaps the hero by 32pt so there is no dead band between
 * art and form. Footer follows the card at a fixed 16pt rhythm; spare
 * height collects below the footer over the immersive background, never
 * as a gap inside the composition.
 *
 * Legacy mode (guidelines, SoulSync intro) keeps the light title block.
 */
export function OnboardingLayout({
  title,
  subtitle,
  eyebrow,
  children,
  footer,
  back,
  topRight,
  art,
  heroImage,
  heroHeight = 320,
  heroChips,
}: OnboardingLayoutProps) {
  const router = useRouter();
  const gutter = useContentGutter();
  const { hero } = useTheme();
  const insets = useSafeAreaInsets();
  const cinematic = !!heroImage;
  const centered = !!art && !cinematic;

  const topBar = (
    <OnboardingTopBar
      left={
        back ? (
          <IconButton
            icon="chevron-back"
            accessibilityLabel="Back"
            variant={cinematic && !hero.light ? 'immersive' : 'ghost'}
            onPress={() => router.back()}
          />
        ) : null
      }
      right={topRight ?? <SosButton variant={cinematic && !hero.light ? 'immersive' : 'glass'} />}
    />
  );

  if (cinematic) {
    return (
      <Screen
        header="none"
        background="default"
        keyboardAware
        contentInsets={false}
        contentStyle={{ flexGrow: 1 }}
        showSos={false}
      >
        <OnboardingScreenInset scrollMode>
          {/* Hero bleeds past the gutter to the container edge. */}
          <View
            style={{
              marginHorizontal: -gutter,
              marginTop: -(insets.top + 4),
              minHeight: heroHeight,
              backgroundColor: hero.surface,
              borderBottomLeftRadius: 32,
              borderBottomRightRadius: 32,
              ...PIXEL.navyShadow,
            }}
          >
            <View
              style={{
                flex: 1,
                minHeight: heroHeight,
                borderBottomLeftRadius: 32,
                borderBottomRightRadius: 32,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: hero.border,
              }}
            >
              <Image
                source={heroImage}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' }}
                resizeMode="cover"
                resizeMethod="resize"
                fadeDuration={300}
                accessible={false}
                accessibilityIgnoresInvertColors
              />
              <LinearGradient
                colors={[...hero.scrim]}
                locations={[0, 0.55, 1]}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
              />
              <LinearGradient
                colors={['rgba(255,255,255,0.16)', 'rgba(255,255,255,0)']}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 72 }}
                pointerEvents="none"
              />
              <View style={{ flex: 1, paddingHorizontal: gutter, paddingTop: insets.top + 4, paddingBottom: 44 }}>
                {topBar}
                <View style={{ flex: 1 }} />
                {art ? <View style={{ marginBottom: 12 }}>{art}</View> : null}
                {eyebrow ? (
                  <StaggeredFadeIn index={1} delayMs={40}>
                    <Text variant="overline" style={{ color: hero.eyebrow }}>
                      {eyebrow}
                    </Text>
                  </StaggeredFadeIn>
                ) : null}
                <StaggeredFadeIn index={1} delayMs={40}>
                  <Text variant="display" style={{ marginTop: 6, color: hero.text }}>
                    {title}
                  </Text>
                </StaggeredFadeIn>
                {subtitle ? (
                  <StaggeredFadeIn index={2} delayMs={80}>
                    <Text variant="body" style={{ marginTop: 6, color: hero.textSecondary }}>
                      {subtitle}
                    </Text>
                  </StaggeredFadeIn>
                ) : null}
                <View style={{ width: 40, height: 3, borderRadius: 2, backgroundColor: hero.eyebrow, marginTop: 14 }} />
                {heroChips?.length ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                    {heroChips.map((chip) => (
                      <View key={chip} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: hero.chipBg, borderWidth: 1, borderColor: hero.chipBorder }}>
                        <Text variant="caption" style={{ color: hero.textSecondary }}>{chip}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {/* Glass form card overlapping the hero — depth, not a flat sheet. */}
          <View style={{ marginTop: -36, ...PIXEL.navyShadow }}>
            <GlassCard level="strong" radius={28} padding={24} highlight>
              {children}
            </GlassCard>
          </View>

          {footer ? (
            <View style={{ marginTop: 16, ...PIXEL.navyShadowSoft }}>
              <GlassCard level="strong" radius={24} padding={16} highlight>
                {footer}
              </GlassCard>
            </View>
          ) : null}
        </OnboardingScreenInset>
      </Screen>
    );
  }

  return (
    <Screen
      header="none"
      background="onboarding"
      keyboardAware
      contentInsets={false}
      contentStyle={{ flexGrow: 1 }}
      showSos={false}
    >
      <OnboardingScreenInset scrollMode>
        {topBar}
        <View style={{ flexGrow: 0.35, minHeight: 8 }} />
        <View
          style={{
            gap: ONBOARDING_TITLE_BLOCK_GAP,
            alignItems: centered ? 'center' : undefined,
            marginBottom: ONBOARDING_SECTION_GAP,
            flexShrink: 0,
          }}
        >
          {art ? <View style={{ marginBottom: 4 }}>{art}</View> : null}
          {eyebrow ? (
            <StaggeredFadeIn index={1} delayMs={40}>
              <Text variant="overline" tone="accent" style={{ alignSelf: centered ? 'center' : undefined }}>
                {eyebrow}
              </Text>
            </StaggeredFadeIn>
          ) : null}
          <StaggeredFadeIn index={1} delayMs={40}>
            <Text variant="title1" style={{ textAlign: centered ? 'center' : 'left' }}>
              {title}
            </Text>
          </StaggeredFadeIn>
          {subtitle ? (
            <StaggeredFadeIn index={2} delayMs={80}>
              <Text variant="body" tone="secondary" style={{ textAlign: centered ? 'center' : 'left' }}>
                {subtitle}
              </Text>
            </StaggeredFadeIn>
          ) : null}
        </View>
        <GlassCard style={{ flexShrink: 0 }}>{children}</GlassCard>
        <View style={{ flexGrow: 1, minHeight: 16 }} />
        {footer ? <View style={{ paddingTop: 16, gap: 12, flexShrink: 0 }}>{footer}</View> : null}
      </OnboardingScreenInset>
    </Screen>
  );
}
