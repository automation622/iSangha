import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useContentGutter } from '../../lib/responsive';

/** Consistent safe area + gutter for onboarding routes (no double navBar padding). */
export function OnboardingScreenInset({
  children,
  scrollMode,
}: {
  children: ReactNode;
  /** Inside a ScrollView: grow with content instead of forcing the viewport height. */
  scrollMode?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const gutter = useContentGutter();
  return (
    <View
      style={{
        flex: scrollMode ? undefined : 1,
        flexGrow: 1,
        alignSelf: 'center',
        width: '100%',
        maxWidth: 430,
        paddingTop: insets.top + 4,
        paddingHorizontal: gutter,
        paddingBottom: Math.max(insets.bottom, 12),
      }}
    >
      {children}
    </View>
  );
}