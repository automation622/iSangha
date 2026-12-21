import type { ReactNode } from 'react';
import { View } from 'react-native';
import { ONBOARDING_TOP_BAR_HEIGHT } from './onboardingChrome';

export function OnboardingTopBar({
  left,
  right,
}: {
  left: ReactNode;
  right: ReactNode;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: ONBOARDING_TOP_BAR_HEIGHT,
        width: '100%',
        flexShrink: 0,
      }}
    >
      <View style={{ flex: 1, alignItems: 'flex-start', justifyContent: 'center' }}>{left}</View>
      <View style={{ flex: 1, alignItems: 'flex-end', justifyContent: 'center' }}>{right}</View>
    </View>
  );
}