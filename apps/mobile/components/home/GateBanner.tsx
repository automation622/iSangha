import { useRouter } from 'expo-router';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Banner } from '@isangha/ui';
import { useApp } from '../../lib/AppContext';
import { useTheme } from '../../lib/theme';

export function GateBanner() {
  const router = useRouter();
  const { pendingFeedbackSession, soulSyncBlocked } = useApp();
  const { motion, reduceMotion } = useTheme();
  const entering = reduceMotion
    ? undefined
    : FadeInUp.delay(0)
        .springify()
        .damping(motion.spring.snappy.damping)
        .stiffness(motion.spring.snappy.stiffness);
  if (pendingFeedbackSession) {
    return (
      <Animated.View entering={entering}>
      <Banner
        tone="warning"
        title="Close your last circle to join"
        message="A quick reflection is required before your next room."
        actionLabel="Reflect"
        onAction={() => router.push('/karma/feedback')}
      />
      </Animated.View>
    );
  }
  if (soulSyncBlocked) {
    return (
      <Animated.View entering={entering}>
      <Banner
        tone="info"
        title="Finish Core Sync to join rooms"
        message="A few answers help us match you safely."
        actionLabel="Continue"
        onAction={() => router.push('/soul-sync')}
      />
      </Animated.View>
    );
  }
  return null;
}
