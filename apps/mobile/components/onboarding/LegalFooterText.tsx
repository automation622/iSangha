import { Platform, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PressableScale, Text } from '@isangha/ui';

export function LegalFooterText() {
  const router = useRouter();
  // Visual text stays caption-size; the pressable box is a full 44x44
  // touch target (hitSlop alone does not enlarge the rendered target).
  const linkStyle = {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 4,
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as const) : null),
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 4,
      }}
    >
      <Text variant="caption" tone="tertiary">
        By continuing, you agree to our
      </Text>
      <PressableScale
        scaleTo={0.96}
        haptic="selection"
        onPress={() => router.push('/legal/terms')}
        accessibilityRole="link"
        hitSlop={4}
        style={linkStyle}
      >
        <Text
          variant="caption"
          tone="accent"
          style={{ textDecorationLine: 'underline', textDecorationStyle: 'solid' }}
        >
          Terms
        </Text>
      </PressableScale>
      <Text variant="caption" tone="tertiary">
        and
      </Text>
      <PressableScale
        scaleTo={0.96}
        haptic="selection"
        onPress={() => router.push('/legal/privacy')}
        accessibilityRole="link"
        hitSlop={4}
        style={linkStyle}
      >
        <Text
          variant="caption"
          tone="accent"
          style={{ textDecorationLine: 'underline', textDecorationStyle: 'solid' }}
        >
          Privacy Policy
        </Text>
      </PressableScale>
      <Text variant="caption" tone="tertiary">
        .
      </Text>
    </View>
  );
}
