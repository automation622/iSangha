import { Linking, Platform, Pressable, View } from 'react-native';
import { Text } from '@isangha/ui';

const TERMS_URL = 'https://isangha.app/terms';
const PRIVACY_URL = 'https://isangha.app/privacy';

export function LegalFooterText() {
  const open = (url: string) => {
    void Linking.openURL(url).catch(() => {});
  };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', gap: 4 }}>
      <Text variant="caption" tone="tertiary">
        By continuing, you agree to our
      </Text>
      <Pressable
        onPress={() => open(TERMS_URL)}
        accessibilityRole="link"
        hitSlop={8}
        style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as const) : undefined}
      >
        <Text
          variant="caption"
          tone="accent"
          style={{ textDecorationLine: 'underline', textDecorationStyle: 'solid' }}
        >
          Terms
        </Text>
      </Pressable>
      <Text variant="caption" tone="tertiary">
        and
      </Text>
      <Pressable
        onPress={() => open(PRIVACY_URL)}
        accessibilityRole="link"
        hitSlop={8}
        style={Platform.OS === 'web' ? ({ cursor: 'pointer' } as const) : undefined}
      >
        <Text
          variant="caption"
          tone="accent"
          style={{ textDecorationLine: 'underline', textDecorationStyle: 'solid' }}
        >
          Privacy Policy
        </Text>
      </Pressable>
      <Text variant="caption" tone="tertiary">
        .
      </Text>
    </View>
  );
}