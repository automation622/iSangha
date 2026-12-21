import React, { useEffect, useState } from 'react';
import { ThemeProvider as UIThemeProvider, useTheme as useUITheme } from '@isangha/ui';
import { safeGetItem, safeSetItem } from './safeStorage';
import type { ColorScheme, ThemeContextValue, ThemeMode } from '@isangha/ui';

export type { ThemeMode, ColorScheme, ThemeContextValue };

const STORAGE_KEY = 'isangha-theme-mode';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('auto');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    safeGetItem(STORAGE_KEY)
      .then((v) => {
        if (!alive) return;
        if (v === 'light' || v === 'dark' || v === 'system' || v === 'auto') setModeState(v);
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const setMode = (m: ThemeMode) => {
    setModeState(m);
    void safeSetItem(STORAGE_KEY, m);
  };

  return (
    <UIThemeProvider mode={ready ? mode : 'auto'} onModeChange={setMode}>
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