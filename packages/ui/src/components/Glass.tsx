import React from 'react';
import { Platform, StyleSheet, View, type ViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableScale } from './PressableScale';
import { LiquidRim } from './LiquidGlass';
import { useTheme } from '../theme';
import type { ElevationLevel, RadiusToken, SpaceToken, Tone, CoverVariant } from '../theme/types';
import { toneColors } from '../theme/tone';

export type GlassLevel = 'card' | 'strong' | 'subtle' | 'chrome' | 'sheet' | 'immersive';
export type GlassBlur = 'chrome' | 'sheet' | 'overlay' | 'immersive' | false;

export interface GlassSurfaceProps extends ViewProps {
  level?: GlassLevel;
  blur?: GlassBlur;
  radius?: RadiusToken | number;
  elevation?: ElevationLevel;
  border?: boolean;
  highlight?: boolean;
  padding?: SpaceToken | number;
  tint?: 'none' | Exclude<Tone, 'neutral'> | CoverVariant;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

function fillForLevel(
  level: GlassLevel,
  colors: ReturnType<typeof useTheme>['colors'],
  immersive: ReturnType<typeof useTheme>['immersive'],
): string {
  switch (level) {
    case 'strong':
      return colors.glassFillStrong as string;
    case 'subtle':
      return colors.glassFillSubtle as string;
    case 'chrome':
      // Solid chrome on web avoids a rectangular BlurView/backdrop slab behind the pill tab bar.
      return Platform.OS === 'web'
        ? (colors.glassChromeSolid as string)
        : (colors.glassChrome as string);
    case 'sheet':
      return colors.glassSheet as string;
    case 'immersive':
      return immersive.glass as string;
    default:
      return colors.glassFill as string;
  }
}

function defaultElevation(level: GlassLevel): ElevationLevel {
  if (level === 'subtle' || level === 'immersive') return 'e0';
  if (level === 'chrome') return 'e2';
  if (level === 'sheet') return 'e3';
  return 'e1';
}

export function GlassSurface({
  level = 'card',
  blur: blurLevel = false,
  radius = 'xl',
  elevation,
  border = true,
  highlight,
  padding = 0,
  tint = 'none',
  style,
  contentStyle,
  children,
  ...rest
}: GlassSurfaceProps) {
  const theme = useTheme();
  const { colors, radius: r, elevation: elev, scheme, glassMode, immersive } = theme;
  const borderRadius = typeof radius === 'number' ? radius : r[radius];
  const fill = fillForLevel(level, colors, immersive);
  const borderColor = level === 'immersive' ? immersive.border : (colors.glassBorder as string);
  const shadow = elev[elevation ?? defaultElevation(level)];
  const showHighlight = highlight ?? (level !== 'subtle' && level !== 'immersive');
  const resolvedBlur =
    blurLevel ||
    (level === 'chrome' ? 'chrome' : level === 'sheet' ? 'sheet' : false);

  return (
    <View style={[{ borderRadius, borderCurve: 'continuous', boxShadow: shadow as unknown as string, shadowColor: colors.navy as string, shadowOpacity: scheme === 'dark' ? 0.45 : 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: level === 'subtle' || level === 'immersive' ? 0 : 6 }, style]} {...rest}>
      <View
        style={[
          {
            borderRadius,
            borderCurve: 'continuous',
            flexGrow: 1,
            overflow: 'hidden',
            backgroundColor: fill,
            borderWidth: border ? 1 : 0,
            borderColor: border ? borderColor : 'transparent',
            boxShadow: showHighlight ? (elev.highlight as unknown as string) : undefined,
            padding: typeof padding === 'number' ? padding : theme.space[padding],
          },
          contentStyle,
        ]}
      >
        {resolvedBlur && glassMode === 'blur' && Platform.OS === 'ios' ? (
          <BlurView
            intensity={theme.blur[resolvedBlur].intensity}
            tint={scheme === 'dark' ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {resolvedBlur && glassMode === 'blur' && Platform.OS === 'ios' ? (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.glassOverlayTint as string },
            ]}
          />
        ) : null}
        {resolvedBlur && glassMode === 'blur' && Platform.OS === 'web' ? (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backdropFilter: theme.blur[resolvedBlur].css,
                WebkitBackdropFilter: theme.blur[resolvedBlur].css,
                backgroundColor: fill,
              } as ViewStyle,
            ]}
          />
        ) : null}
        {level === 'card' || level === 'strong' ? (
          <LinearGradient
            colors={scheme === 'dark' ? ['rgba(242,212,146,0.10)','rgba(255,255,255,0.08)','rgba(15,30,75,0.22)'] : ['rgba(255,255,255,0.85)','rgba(201,162,39,0.07)','rgba(15,30,75,0.10)']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill} pointerEvents="none"
          />
        ) : null}
        {level === 'chrome' || level === 'sheet' ? (
          <LiquidRim radius={borderRadius} strength={level === 'chrome' ? 0.55 : 0.4} />
        ) : null}
        {tint !== 'none' ? (
          <LinearGradient
            colors={[
              tint === 'accent' ||
              tint === 'success' ||
              tint === 'warning' ||
              tint === 'danger' ||
              tint === 'karma' ||
              tint === 'sos'
                ? toneColors(colors, tint).soft
                : (theme.cover[tint as CoverVariant]?.[1] ?? (colors.accentSoft as string)),
              'transparent',
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.7, y: 0.7 }}
            style={[StyleSheet.absoluteFill, { opacity: scheme === 'dark' ? 0.22 : 0.18 }]}
            pointerEvents="none"
          />
        ) : null}
        {children}
      </View>
    </View>
  );
}

export interface GlassCardProps extends Omit<GlassSurfaceProps, 'level'> {
  level?: 'card' | 'strong' | 'subtle';
  compact?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function GlassCard({
  level = 'card',
  compact,
  onPress,
  accessibilityLabel,
  padding,
  children,
  testID,
  ...rest
}: GlassCardProps) {
  const theme = useTheme();
  const pad = padding ?? (compact ? 16 : theme.layout.cardPadding);
  // E2E/a11y: when the card is pressable the testID belongs on the
  // PressableScale (the element Maestro/Detox taps), not the inner surface.
  const inner = (
    <GlassSurface level={level} padding={pad as SpaceToken} {...(onPress ? rest : { ...rest, testID })}>
      {children}
    </GlassSurface>
  );
  if (!onPress) return inner;
  const flexValue = StyleSheet.flatten(rest.style)?.flex;
  return (
    <PressableScale
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      scaleTo={theme.motion.press.card}
      style={{ alignSelf: 'stretch', ...(flexValue !== undefined ? { flex: flexValue } : null) }}
    >
      {inner}
    </PressableScale>
  );
}