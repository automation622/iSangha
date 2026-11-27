import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Platform, useColorScheme } from 'react-native';
import { createTheme } from './createTheme';
import type { ColorScheme, GlassMode, ThemeContextValue, ThemeMode } from './types';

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

  const resolved: ColorScheme =
    mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;

  const glassMode = detectGlassMode(forceGlassMode, reduceTransparency);

  const value = useMemo<ThemeContextValue>(() => {
    const theme = createTheme(resolved, { glassMode });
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
  }, [resolved, glassMode, mode, onModeChange, reduceMotion, reduceTransparency]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme outside ThemeProvider');
  return ctx;
}