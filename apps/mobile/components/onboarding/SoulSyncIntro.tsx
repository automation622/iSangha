import { View } from 'react-native';
import { Badge, PrimaryButton } from '@isangha/ui';
import { OnboardingLayout } from './OnboardingLayout';
import { IntroArt } from './IntroArt';

export interface SoulSyncIntroProps {
  onBegin: () => void;
}

export function SoulSyncIntro({ onBegin }: SoulSyncIntroProps) {
  return (
    <OnboardingLayout
      eyebrow="SOUL SYNC"
      title="Let's find your circle"
      subtitle="A few short questions help us suggest circles where you might feel at home. Your answers stay yours — change them anytime."
      art={
        <View style={{ transform: [{ scale: 0.5 }], height: 120 }}>
          <IntroArt slide={0} />
        </View>
      }
      footer={
        <PrimaryButton testID="soul-sync-begin" title="Begin when you're ready" size="lg" fullWidth onPress={onBegin} accessibilityLabel="Begin Soul Sync when you are ready" />
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        <Badge label="A few questions" icon="list-outline" tone="neutral" size="md" />
        <Badge label="Take your time" icon="time-outline" tone="neutral" size="md" />
      </View>
    </OnboardingLayout>
  );
}