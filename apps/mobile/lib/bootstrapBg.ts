import { Appearance } from 'react-native';

/** Semantic page background before ThemeProvider mounts (matches design-tokens.json). */
export function bootstrapBackground(): string {
  return Appearance.getColorScheme() === 'dark' ? '#0A0F1E' : '#F3F5FD';
}