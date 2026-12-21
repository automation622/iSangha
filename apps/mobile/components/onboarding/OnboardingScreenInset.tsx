import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useContentGutter } from '../../lib/responsive';

/** Consistent safe area + gutter for onboarding routes (no double navBar padding). */
export function OnboardingScreenInset({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const gutter = useContentGutter();
  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top + 4,
        paddingHorizontal: gutter,
        paddingBottom: Math.max(insets.bottom, 12),
      }}
    >
      {children}
    </View>
  );
}