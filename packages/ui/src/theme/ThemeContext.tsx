import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, useColorScheme, StyleSheet } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { createTheme } from './createTheme';
import type { ColorScheme, DayPhaseName, GlassMode, ThemeContextValue, ThemeIdentity, ThemeMode } from './types';

export interface ThemeProviderProps {
  mode: ThemeMode;
  onModeChange: (mode: ThemeMode) => void;
  forceGlassMode?: GlassMode;
  children: React.ReactNode;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function detectGlassMode(force: GlassMode | undefined, reduceTransparency: boolean): GlassMode {
  if (force) return force;
  if (reduceTransparency) return 'solid';
  if (Platform.OS === 'android') return 'solid';
  if (Platform.OS === 'web') {
    if (typeof CSS !== 'undefined' && CSS.supports) {
      const ok =
        CSS.supports('backdrop-filter', 'blur(1px)') ||
        CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
      if (!ok) return 'solid';
    }
  }
  return 'blur';
}

export function ThemeProvider({ mode, onModeChange, forceGlassMode, children }: ThemeProviderProps) {
  const system = useColorScheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      AccessibilityInfo.isReduceTransparencyEnabled?.()
        ?.then(setReduceTransparency)
        .catch(() => undefined);
      const sub = AccessibilityInfo.addEventListener?.(
        'reduceTransparencyChanged' as 'reduceMotionChanged',
        setReduceTransparency as (v: boolean) => void,
      );
      return () => sub?.remove();
    }
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more)');
      const update = () => setReduceTransparency(mq.matches);
      update();
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  // Dynamic dawn/dusk: auto follows local time, re-checked every minute.
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    if (mode !== 'auto') return undefined;
    setHour(new Date().getHours());
    const t = setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => clearInterval(t);
  }, [mode]);

  const resolved: ColorScheme =
    mode === 'auto'
      ? hour >= 5 && hour < 17
        ? 'light'
        : 'dark'
      : mode === 'system'
        ? system === 'dark'
          ? 'dark'
          : 'light'
        : mode;

  const glassMode = detectGlassMode(forceGlassMode, reduceTransparency);

  // Identity keeps the four modes visually distinct, not just light/dark.
  const identity: ThemeIdentity =
    mode === 'auto' ? 'dawnDusk' : mode === 'system' ? 'system' : mode === 'light' ? 'dawnGlass' : 'cinematic';
  const phase: DayPhaseName = hour >= 5 && hour < 9 ? 'dawn' : hour >= 9 && hour < 17 ? 'day' : hour >= 17 && hour < 21 ? 'dusk' : 'night';

  const value = useMemo<ThemeContextValue>(() => {
    const theme = createTheme(resolved, { glassMode, identity, phase });
    return {
      ...theme,
      mode,
      resolved,
      setMode: onModeChange,
      reduceMotion,
      reduceTransparency,
      glassMode,
      fontScale: 1,
    };
  }, [resolved, glassMode, identity, phase, mode, onModeChange, reduceMotion, reduceTransparency]);

  // Crossfade the root surface colour over 160ms on scheme change.
  // (Previously the whole app dimmed to 0.92 opacity — removed: content
  // should never flash darker because the theme switched.)
  const bgProgress = useSharedValue(1);
  const bgFrom = useRef(value.colors.background as string);
  const bgTo = useRef(value.colors.background as string);
  const prevResolved = useRef(`${resolved}:${identity}:${phase}`);

  useEffect(() => {
    const key = `${resolved}:${identity}:${phase}`;
    if (prevResolved.current === key) return;
    prevResolved.current = key;
    bgFrom.current = bgTo.current;
    bgTo.current = value.colors.background as string;
    if (reduceMotion) {
      bgProgress.value = 1;
      return;
    }
    bgProgress.value = 0;
    bgProgress.value = withTiming(1, { duration: 160 });
  }, [bgProgress, reduceMotion, resolved, identity, phase, value.colors.background]);

  const surfaceStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(bgProgress.value, [0, 1], [bgFrom.current, bgTo.current]),
  }));

  return (
    <ThemeContext.Provider value={value}>
      <Animated.View style={[styles.themeRoot, surfaceStyle]}>{children}</Animated.View>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  themeRoot: { flex: 1 },
});

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme outside ThemeProvider');
  return ctx;
}