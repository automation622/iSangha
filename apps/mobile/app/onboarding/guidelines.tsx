import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton, Text, type IconName } from '@isangha/ui';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { StaggeredFadeIn } from '../../components/motion/StaggeredFadeIn';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

const GUIDELINES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'ear-outline',
    title: 'Listen first',
    body: 'Give others space. Presence matters more than perfect words.',
  },
  {
    icon: 'heart-dislike-outline',
    title: 'No need to fix anyone',
    body: 'Share your experience if you want — you never have to fix anyone.',
  },
  {
    icon: 'flag-outline',
    title: 'Ask for help anytime',
    body: 'If something feels unsafe, use Report or SOS. You will be believed, and hosts and safety tools are here for you.',
  },
];

export default function GuidelinesScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { soulSyncBlocked } = useApp();

  const onAgree = () => {
    router.replace(soulSyncBlocked ? '/soul-sync' : '/(tabs)/rooms');
  };

  return (
    <OnboardingLayout
      title="Circle guidelines"
      subtitle="A few gentle agreements that help everyone feel safe here."
      footer={
        <PrimaryButton testID="guidelines-agree" title="I agree" size="lg" fullWidth haptic="medium" onPress={onAgree} />
      }
    >
      <View style={{ gap: 16 }}>
        {GUIDELINES.map((row, i) => (
          <StaggeredFadeIn key={row.title} index={i}>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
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
            </View>
          </StaggeredFadeIn>
        ))}
        <StaggeredFadeIn index={3}>
          <Text variant="footnote" tone="tertiary">
            If these agreements aren't kept, room access may pause for a while — to keep everyone safe. What's shared in circles is held with care.
          </Text>
        </StaggeredFadeIn>
      </View>
    </OnboardingLayout>
  );
}