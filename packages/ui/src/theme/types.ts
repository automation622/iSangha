import type { Ionicons } from '@expo/vector-icons';

export type ColorScheme = 'light' | 'dark';
/** auto = dynamic dawn/dusk by local time (dawn/day light, dusk/night dark). */
export type ThemeMode = 'auto' | 'system' | 'light' | 'dark';
/**
 * Visual identity per mode — modes must never collapse into plain
 * light/dark: dawnGlass = warm ivory, cinematic = deep navy + gold,
 * dawnDusk = phase-tinted gradients, system = neutral platform greys.
 */
export type ThemeIdentity = 'dawnGlass' | 'cinematic' | 'dawnDusk' | 'system';
export type DayPhaseName = 'dawn' | 'day' | 'dusk' | 'night';

/** Hero surface tokens: scrims/wash/type over imagery, per identity. */
export interface HeroTokens {
  /** Full-bleed wash over the photo (ivory in light identities). */
  wash: string;
  scrim: readonly [string, string, string];
  scrimSoft: readonly [string, string];
  text: string;
  textSecondary: string;
  eyebrow: string;
  border: string;
  /** Placeholder/backdrop behind imagery while it loads. */
  surface: string;
  chipBg: string;
  chipBorder: string;
  shadow: string;
  /** True when hero type is dark ink on a light scrim. */
  light: boolean;
}
export type GlassMode = 'blur' | 'solid';
export type TypeVariant =
  | 'display'
  | 'largeTitle'
  | 'title1'
  | 'title2'
  | 'title3'
  | 'headline'
  | 'body'
  | 'bodyStrong'
  | 'reading'
  | 'callout'
  | 'subhead'
  | 'label'
  | 'footnote'
  | 'caption'
  | 'overline'
  | 'numeralXL'
  | 'numeralL'
  | 'numeralM';
export type TextTone =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'disabled'
  | 'accent'
  | 'onAccent'
  | 'inverse'
  | 'success'
  | 'warning'
  | 'danger'
  | 'sos'
  | 'karma'
  | 'immersive'
  | 'immersiveSecondary'
  | 'immersiveTertiary';
export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'karma' | 'sos';
export type ElevationLevel = 'e0' | 'e1' | 'e2' | 'e3' | 'glow' | 'glowDanger';
export type BlurLevel = 'chrome' | 'sheet' | 'overlay' | 'immersive';
export type AuroraVariant = 'default' | 'onboarding' | 'immersive' | 'none';
export type RadiusToken = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'pill';
export type SpaceToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 10 | 12 | 16;
export type CoverVariant = 'dawn' | 'dusk' | 'ocean' | 'forest' | 'lavender' | 'night' | 'ember';
export type CoverMotif = 'waves' | 'orb' | 'rings' | 'petals' | 'lines';
export type IconName = keyof typeof Ionicons.glyphMap;

export interface TypeStyle {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  textTransform?: 'uppercase';
  maxFontSizeMultiplier: number;
}

export interface AuroraSpec {
  base: readonly [string, string];
  blobs: readonly { color: string; opacity: number; cx: number; cy: number; r: number }[];
}

export type SemanticColors = Record<string, string>;
export type ImmersiveColors = Record<string, string>;
export type LegacySpacing = Record<string, number>;
export type LegacyFontSize = Record<string, number>;
export type LegacyColors = Record<string, string | string[]> & {
  actionPrimary: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  background: string;
  surface: string;
  navBar: string;
  error: string;
  success: string;
};

export interface LayoutTokens {
  gutter: number;
  contentGap: number;
  sectionGap: number;
  stackGap: number;
  cardPadding: number;
  heroPadding: number;
  navBarHeight: number;
  tabBarHeight: number;
  tabBarSideInset: number;
  tabBarBottom: number;
  tabBarClearance: number;
  actionBarHeight: number;
  actionBarClearance: number;
  touchMin: number;
  frameMaxWidth: number;
  frameFloatingMinViewport: number;
  frameFloatingMinHeight: number;
  frameFloatingMaxHeight: number;
  frameRadius: number;
  readingMaxWidth: number;
}

export interface MotionTokens {
  duration: Record<string, number>;
  easing: Record<string, unknown>;
  spring: Record<string, { damping: number; stiffness: number; mass: number }>;
  decay: { deceleration: number; velocityFactor: number };
  press: Record<string, number>;
  stagger: { delay: number; max: number; translateY: number };
  loop: Record<string, number>;
  breath: Record<string, number[]>;
}

export interface Theme {
  scheme: ColorScheme;
  identity: ThemeIdentity;
  phase: DayPhaseName;
  hero: HeroTokens;
  colors: SemanticColors & LegacyColors;
  immersive: ImmersiveColors;
  aurora: Record<'default' | 'onboarding' | 'immersive', AuroraSpec>;
  type: Record<TypeVariant, TypeStyle>;
  space: Record<SpaceToken, number>;
  layout: LayoutTokens;
  radius: Record<RadiusToken, number> & { chip: number };
  elevation: Record<ElevationLevel, string> & { highlight: string };
  blur: Record<BlurLevel, { intensity: number; css: string; fallback?: string }>;
  motion: MotionTokens;
  avatarGradients: readonly (readonly [string, string])[];
  cover: Record<CoverVariant, readonly [string, string, string]>;
  categoryCover: Record<string, CoverVariant>;
  /** @deprecated legacy aliases */
  spacing: LegacySpacing;
  fontSize: LegacyFontSize;
}

export interface ThemeContextValue extends Theme {
  mode: ThemeMode;
  resolved: ColorScheme;
  setMode: (mode: ThemeMode) => void;
  reduceMotion: boolean;
  reduceTransparency: boolean;
  glassMode: GlassMode;
  /** @deprecated always 1 */
  fontScale: number;
}

export interface FrameInfo {
  width: number;
  height: number;
  mode: 'full' | 'column' | 'floating';
  offsetTop: number;
  offsetBottom: number;
}