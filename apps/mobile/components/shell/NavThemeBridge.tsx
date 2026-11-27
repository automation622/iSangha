import React from 'react';
import { ThemeProvider as NavThemeProvider, DarkTheme, DefaultTheme } from 'expo-router';
import { useTheme } from '../../lib/theme';

export function NavThemeBridge({ children }: { children: React.ReactNode }) {
  const { resolved, colors } = useTheme();
  const base = resolved === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.bg as string,
      card: colors.bg as string,
      text: colors.text as string,
      border: colors.separator as string,
      primary: colors.accent as string,
    },
  };
  return <NavThemeProvider value={theme}>{children}</NavThemeProvider>;
}