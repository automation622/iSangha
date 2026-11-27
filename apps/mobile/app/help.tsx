import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AnimatedPressable } from '../components/motion/AnimatedPressable';
import { Screen } from '../components/Screen';
import { useTheme } from '../lib/theme';

const faqs = [
  { q: 'What is Soul Sync?', a: 'A short questionnaire that unlocks room matching.' },
  { q: 'Why karma feedback?', a: 'After each call you rate participants to keep circles safe.' },
  { q: 'Is my data real?', a: 'This build is fully mocked on your device for design testing.' },
];

export default function HelpScreen() {
  const router = useRouter();
  const { colors, fontSize, spacing } = useTheme();

  return (
    <Screen title="Help & Support" showSos={false}>
      {faqs.map((item) => (
        <View
          key={item.q}
          style={{
            backgroundColor: colors.surface,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: colors.border,
            padding: spacing.md,
            gap: 4,
          }}
        >
          <Text style={{ fontFamily: 'Barlow_700Bold', color: colors.textPrimary }}>{item.q}</Text>
          <Text style={{ fontFamily: 'Barlow_400Regular', color: colors.textSecondary, lineHeight: 22 }}>{item.a}</Text>
        </View>
      ))}
      <AnimatedPressable onPress={() => router.push('/settings')}>
        <Text style={{ fontFamily: 'Barlow_600SemiBold', color: colors.actionPrimary, fontSize: fontSize.body, paddingVertical: 12 }}>
          Contact support (mock) → settings
        </Text>
      </AnimatedPressable>
    </Screen>
  );
}