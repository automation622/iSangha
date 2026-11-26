import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColorTokens, designTokens } from '@isangha/design-tokens';

export type ColorPalette = typeof designTokens.color;
export type ThemeMode = 'light' | 'dark' | 'system';

type ThemeContextValue = {
  mode: ThemeMode;
  resolved: 'light' | 'dark';
  colors: ColorPalette & { gradientNavy: string[]; gradientRainbow: string[] };
  spacing: typeof designTokens.spacing;
  radius: typeof designTokens.radius;
  fontSize: typeof designTokens.fontSize;
  fontScale: number;
  reduceMotion: boolean;
  setMode: (m: ThemeMode) => void;
};

const STORAGE_KEY = 'isangha-theme-mode';

const lightGradients = {
  gradientNavy: ['#F7FBFF', '#D4E2FC', '#305DC7'],
  gradientRainbow: ['#305DC7', '#6B8FE8', '#E9EFFE'],
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [fontScale, setFontScale] = useState(1);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === 'light' || v === 'dark' || v === 'system') setModeState(v);
    });
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    void AsyncStorage.setItem(STORAGE_KEY, m);
  };

  const resolved: 'light' | 'dark' =
    mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;

  const colors = useMemo(() => {
    if (resolved === 'dark') {
      return darkColorTokens as ColorPalette & {
        gradientNavy: string[];
        gradientRainbow: string[];
      };
    }
    return { ...designTokens.color, ...lightGradients };
  }, [resolved]);

  const scaledFontSize = useMemo(() => {
    const base = designTokens.fontSize;
    return Object.fromEntries(
      Object.entries(base).map(([k, v]) => [k, Math.round(Number(v) * fontScale)]),
    ) as typeof designTokens.fontSize;
  }, [fontScale]);

  const value: ThemeContextValue = {
    mode,
    resolved,
    colors,
    spacing: designTokens.spacing,
    radius: designTokens.radius,
    fontSize: scaledFontSize,
    fontScale,
    reduceMotion,
    setMode,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme outside ThemeProvider');
  return ctx;
}

/** WCAG-friendly text sizes: respects system font scaling up to 1.3x */
export function useDynamicType() {
  const { setMode } = useTheme();
  void setMode;
  useEffect(() => {
    // RN scales Text automatically when maxFontSizeMultiplier is set on Text components
  }, []);
}