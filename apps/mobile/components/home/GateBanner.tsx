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
        title="A moment to close your last circle"
        message="A short reflection helps the circle land gently before your next room."
        actionLabel="Take a moment"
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
        title="A few answers, then your circle"
        message="They help us suggest a circle that may feel right. Take your time."
        actionLabel="Begin"
        onAction={() => router.push('/soul-sync')}
      />
      </Animated.View>
    );
  }
  return null;
}
