import { Platform, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@isangha/ui';

export function LegalFooterText() {
  const router = useRouter();
  const linkStyle = Platform.OS === 'web' ? ({ cursor: 'pointer' } as const) : undefined;

  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'baseline',
        gap: 4,
      }}
    >
      <Text variant="caption" tone="tertiary">
        By continuing, you agree to our
      </Text>
      <Pressable
        onPress={() => router.push('/legal/terms')}
        accessibilityRole="link"
        hitSlop={8}
        style={linkStyle}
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
        onPress={() => router.push('/legal/privacy')}
        accessibilityRole="link"
        hitSlop={8}
        style={linkStyle}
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
