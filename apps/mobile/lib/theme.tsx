import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider as UIThemeProvider, useTheme as useUITheme } from '@isangha/ui';
import type { ColorScheme, ThemeContextValue, ThemeMode } from '@isangha/ui';

export type { ThemeMode, ColorScheme, ThemeContextValue };

const STORAGE_KEY = 'isangha-theme-mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (v === 'light' || v === 'dark' || v === 'system') setModeState(v);
      setReady(true);
    });
  }, []);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    void AsyncStorage.setItem(STORAGE_KEY, m);
  };

  if (!ready) return null;

  return (
    <UIThemeProvider mode={mode} onModeChange={setMode}>
      {children}
    </UIThemeProvider>
  );
}

export function useTheme(): ThemeContextValue {
  return useUITheme();
}

/** @deprecated no-op kept for compatibility */
export function useDynamicType(): void {
  /* no-op */
}