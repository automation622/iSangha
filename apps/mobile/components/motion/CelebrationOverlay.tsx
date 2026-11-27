import * as Haptics from 'expo-haptics';
import { useEffect, useMemo } from 'react';
import { Modal, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { GlassCard, GlowOrb, Text, useFrame } from '@isangha/ui';
import { useTheme } from '../../lib/theme';

type Props = {
  visible: boolean;
  title: string;
  subtitle?: string;
  onDismiss: () => void;
};

export function CelebrationOverlay({ visible, title, subtitle, onDismiss }: Props) {
  const { colors, reduceMotion } = useTheme();
  const { width } = useFrame();
  const cardWidth = Math.min(width - 48, 340);

  const particles = useMemo(
    () =>
      Array.from({ length: 6 }).map((_, i) => ({
        id: i,
        left: 20 + ((i * 37) % (cardWidth - 40)),
        top: 12 + ((i * 53) % 80),
        size: 6 + (i % 3) * 2,
      })),
    [cardWidth],
  );

  useEffect(() => {
    if (!visible) return;
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const ms = reduceMotion ? 1800 : 2400;
    const t = setTimeout(onDismiss, ms);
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
        <GlassCard level="strong" tint="accent" style={{ width: cardWidth, alignItems: 'center' }}>
          <View style={{ alignItems: 'center', gap: 12, paddingVertical: 8 }}>
            {!reduceMotion
              ? particles.map((p) => (
                  <View
                    key={p.id}
                    style={{
                      position: 'absolute',
                      left: p.left,
                      top: p.top,
                      width: p.size,
                      height: p.size,
                      borderRadius: p.size,
                      backgroundColor: colors.accentSoft as string,
                      opacity: 0.8,
                    }}
                  />
                ))
              : null}
            <GlowOrb size={96} mode="idle" />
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