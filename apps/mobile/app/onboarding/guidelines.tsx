import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { PrimaryButton, Text, type IconName } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

const STAGGER_MS = 40;
const MAX_STAGGER = 6;

const GUIDELINES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'ear-outline',
    title: 'Listen first',
    body: 'Give others space. Presence matters more than perfect words.',
  },
  {
    icon: 'heart-dislike-outline',
    title: 'No advice-giving pressure',
    body: 'Share your experience if you want — you never have to fix anyone.',
  },
  {
    icon: 'flag-outline',
    title: 'Report concerns',
    body: 'If something feels unsafe, use Report or SOS. Hosts and safety tools are here for you.',
  },
];

export default function GuidelinesScreen() {
  const router = useRouter();
  const { colors, reduceMotion } = useTheme();
  const { soulSyncBlocked } = useApp();

  const onAgree = () => {
    router.replace(soulSyncBlocked ? '/soul-sync' : '/(tabs)/rooms');
  };

  return (
    <OnboardingLayout
      title="Circle guidelines"
      subtitle="A few agreements that keep rooms kind and safe."
      footer={
        <PrimaryButton title="I agree" size="lg" fullWidth haptic="medium" onPress={onAgree} />
      }
    >
      <View style={{ gap: 16 }}>
        {GUIDELINES.map((row, i) => {
          const entering =
            reduceMotion || i >= MAX_STAGGER
              ? FadeIn.duration(90)
              : FadeInDown.delay(i * STAGGER_MS).duration(240);
          return (
            <Animated.View
              key={row.title}
              entering={entering}
              style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: colors.accentSoft as string,
                }}
              >
                <Ionicons name={row.icon} size={20} color={colors.textAccent as string} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text variant="headline">{row.title}</Text>
                <Text variant="callout" tone="secondary">
                  {row.body}
                </Text>
              </View>
            </Animated.View>
          );
        })}
        <Animated.View entering={reduceMotion ? FadeIn.duration(90) : FadeInDown.delay(120).duration(240)}>
          <Text variant="footnote" tone="tertiary">
            Breaking guidelines can pause room access. What's shared in circles stays in circles.
          </Text>
        </Animated.View>
      </View>
    </OnboardingLayout>
  );
}