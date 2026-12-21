import { useEffect, useMemo } from 'react';
import { Modal, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import { GlassCard, Text, useFrame } from '@isangha/ui';
import { RiveLotus } from './RiveMotion';
import { useTheme } from '../../lib/theme';
import { springPop } from '../../lib/motion';

type Props = {
  visible: boolean;
  title: string;
  subtitle?: string;
  onDismiss: () => void;
};

const PARTICLE_COLORS = ['#F2C14E', '#3FA7A0', '#E88CA0', '#7FB2F0', '#FFD166', '#8E5EA2'];

/** One petal particle bursting from the lotus centre on the pop spring. */
function Particle({ index, total }: { index: number; total: number }) {
  const progress = useSharedValue(0);
  const angle = (index / total) * Math.PI * 2 + (index % 3) * 0.35;
  const distance = 72 + ((index * 37) % 56);
  const size = 6 + (index % 3) * 3;

  useEffect(() => {
    progress.value = withDelay(
      (index % 6) * 45,
      withSpring(1, { damping: 14, stiffness: 90, mass: springPop.mass ?? 1 }),
    );
  }, [index, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value < 0.15 ? progress.value / 0.15 : 1 - Math.max(0, progress.value - 0.65) / 0.35,
    transform: [
      { translateX: Math.cos(angle) * distance * progress.value },
      { translateY: Math.sin(angle) * distance * progress.value - progress.value * progress.value * 26 },
      { rotate: `${progress.value * (index % 2 ? 220 : -220)}deg` },
      { scale: 0.4 + progress.value * 0.6 },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          left: '50%',
          top: 64,
          width: size,
          height: size * 1.6,
          marginLeft: -size / 2,
          borderTopLeftRadius: size,
          borderTopRightRadius: size,
          borderBottomLeftRadius: size / 3,
          borderBottomRightRadius: size / 3,
          backgroundColor: PARTICLE_COLORS[index % PARTICLE_COLORS.length],
        },
        style,
      ]}
    />
  );
}

export function CelebrationOverlay({ visible, title, subtitle, onDismiss }: Props) {
  const { colors, reduceMotion } = useTheme();
  const { width } = useFrame();
  const cardWidth = Math.min(width - 48, 340);
  const particleCount = 28;
  const particles = useMemo(() => Array.from({ length: particleCount }, (_, i) => i), []);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(onDismiss, reduceMotion ? 1800 : 2600);
    return () => clearTimeout(t);
  }, [onDismiss, reduceMotion, visible]);

  if (!visible) return null;

  return (
    <Modal transparent visible animationType="none" accessibilityViewIsModal>
      <Animated.View
        entering={FadeIn}
        exiting={FadeOut}
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.scrim as string,
          padding: 24,
        }}
      >
        <GlassCard level="strong" tint="accent" style={{ width: cardWidth, alignItems: 'center', overflow: 'visible' }}>
          <View style={{ alignItems: 'center', gap: 12, paddingVertical: 8 }}>
            {!reduceMotion
              ? particles.map((i) => <Particle key={i} index={i} total={particleCount} />)
              : null}
            <RiveLotus size={128} state="celebrating" playKey={visible ? 1 : 0} />
            <Text variant="title1" align="center">
              {title}
            </Text>
            {subtitle ? (
              <Text variant="callout" tone="secondary" align="center">
                {subtitle}
              </Text>
            ) : null}
          </View>
        </GlassCard>
      </Animated.View>
    </Modal>
  );
}
