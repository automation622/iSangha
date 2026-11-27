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
      subtitle="Five short questions help us suggest rooms where you'll feel at home. Only you can see your answers."
      art={
        <View style={{ transform: [{ scale: 0.5 }], height: 120 }}>
          <IntroArt slide={0} />
        </View>
      }
      footer={
        <PrimaryButton title="Begin" size="lg" fullWidth onPress={onBegin} accessibilityLabel="Begin" />
      }
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        <Badge label="5 questions" icon="list-outline" tone="neutral" size="md" />
        <Badge label="About 1 minute" icon="time-outline" tone="neutral" size="md" />
      </View>
    </OnboardingLayout>
  );
}