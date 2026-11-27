import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { Text } from '@isangha/ui';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';
import { useTheme } from '../../lib/theme';

type Props = {
  visible: boolean;
  title: string;
  subtitle?: string;
  onDismiss: () => void;
};

export function CelebrationOverlay({ visible, title, subtitle, onDismiss }: Props) {
  const { colors, radius, reduceMotion } = useTheme();

  useEffect(() => {
    if (visible && !reduceMotion) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const t = setTimeout(onDismiss, 2200);
      return () => clearTimeout(t);
    }
    if (visible) {
      const t = setTimeout(onDismiss, 1200);
      return () => clearTimeout(t);
    }
  }, [onDismiss, reduceMotion, visible]);

  if (!visible) return null;

  return (
    <Modal transparent visible animationType="none" accessibilityViewIsModal>
      <Animated.View entering={FadeIn} exiting={FadeOut} style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Animated.View
          entering={reduceMotion ? undefined : ZoomIn.springify()}
          style={[
            styles.card,
            {
              backgroundColor: colors.surface as string,
              borderColor: colors.border as string,
              borderRadius: radius.lg,
              shadowColor: colors.accent as string,
              elevation: 10,
            },
          ]}
        >
          <Text variant="title2" tone="accent">
            {title}
          </Text>
          {subtitle ? (
            <Text variant="callout" tone="secondary" style={{ marginTop: 8 }}>
              {subtitle}
            </Text>
          ) : null}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: {
    padding: 28,
    borderWidth: 1,
    minWidth: 260,
    alignItems: 'center',
    shadowOpacity: 0.2,
    shadowRadius: 16,
  },
});